import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { can, ROLE_LABEL } from "./permissions";
import { audience } from "./post-access";
import type { SessionUser } from "./session";
import type { CommentDTO } from "./post-meta";
import { CATEGORIES, POST_TYPES, REACTIONS, type CategoryName, type PostDTO, type PostTypeName } from "./post-meta";

export const postInclude = {
  author: { include: { department: true, role: true } },
  departments: { include: { department: true }, orderBy: { department: { name: "asc" } } },
  media: { orderBy: { position: "asc" } },
  likes: { select: { userId: true, reaction: true } },
  _count: { select: { comments: { where: { deletedAt: null } } } },
} satisfies Prisma.PostInclude;

type PostRow = Prisma.PostGetPayload<{ include: typeof postInclude }>;

export function toDTO(row: PostRow, user: SessionUser): PostDTO {
  const actor = { id: user.id, role: user.role };
  const resource = { ownerId: row.authorId };
  return {
    id: row.id,
    type: row.type,
    category: row.category,
    title: row.title,
    audience: row.departments.map((d) => d.department.name),
    status: row.status,
    rejectReason: row.rejectReason,
    body: row.body,
    isImportant: row.isImportant,
    pinnedAt: row.pinnedAt?.toISOString() ?? null,
    publishedAt: row.publishedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    author: {
      id: row.author.id,
      fullName: row.author.fullName,
      role: ROLE_LABEL[row.author.role.name],
      department: row.author.department?.name ?? null,
    },
    media: row.media.map((m) => ({ id: m.id, kind: m.kind })),
    canEdit: can(actor, "post:edit", resource),
    canDelete: can(actor, "post:delete", resource),
    // Only announcements can be pinned.
    canPin: row.status === "APPROVED" && row.type === "ANNOUNCEMENT" && can(actor, "post:pin"),
    canComment: row.status === "APPROVED" && can(actor, "comment:create"),
    commentCount: row._count.comments,
    reactionCounts: Object.fromEntries(REACTIONS.map((r) => [r, row.likes.filter((l) => l.reaction === r).length])) as PostDTO["reactionCounts"],
    myReaction: row.likes.find((l) => l.userId === user.id)?.reaction ?? null,
    canSeeReactors: can(actor, "reaction:list", resource),
  };
}

export function parseType(v: string | null | undefined): PostTypeName | undefined {
  return (POST_TYPES as readonly string[]).includes(v ?? "") ? (v as PostTypeName) : undefined;
}
export function parseCategory(v: string | null | undefined): CategoryName | undefined {
  return (CATEGORIES as readonly string[]).includes(v ?? "") ? (v as CategoryName) : undefined;
}

export const PAGE_SIZE = 10;

export async function listPosts(opts: {
  user: SessionUser;
  category?: CategoryName;
  type?: PostTypeName;
  authorId?: string;
  cursor?: string;
  pinned?: "only" | "exclude" | "any";
  take?: number;
  departmentOnly?: boolean;
}) {
  const { user, category, type, authorId, cursor, pinned = "any", take = PAGE_SIZE } = opts;
  const where: Prisma.PostWhereInput = {
    deletedAt: null,
    AND: [audience(user)],
    ...(opts.departmentOnly ? { departments: { some: { departmentId: user.departmentId ?? -1 } } } : {}),
    // Feeds show approved posts, plus your own that are still waiting or were rejected.
    OR: [{ status: "APPROVED" }, { authorId: user.id }],
    ...(category ? { category } : {}),
    ...(type ? { type } : {}),
    ...(authorId ? { authorId } : {}),
    ...(pinned === "exclude" ? { pinnedAt: null } : {}),
    ...(pinned === "only" ? { pinnedAt: { not: null } } : {}),
  };
  const rows = await db.post.findMany({
    where,
    include: postInclude,
    orderBy: pinned === "only" ? [{ pinnedAt: "desc" }, { id: "desc" }] : [{ publishedAt: "desc" }, { id: "desc" }],
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = rows.length > take;
  const page = hasMore ? rows.slice(0, take) : rows;
  return {
    posts: page.map((r) => toDTO(r, user)),
    nextCursor: hasMore ? page[page.length - 1]!.id : null,
  };
}

// ───────── Validation ─────────

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use at most ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const createPostSchema = z
  .object({
    type: z.enum(POST_TYPES).default("POST"),
    category: z.enum(CATEGORIES).optional(),
    title: optionalText(150),
    body: z.string().trim().min(1, "Write something first.").max(5000, "Use at most 5000 characters."),
    isImportant: z.boolean().default(false),
  })
  .refine((d) => d.type === "POST" || !!d.title, {
    path: ["title"],
    message: "Announcements and updates need a title.",
  });

export const updatePostSchema = z.object({
  title: z.string().trim().max(150, "Use at most 150 characters.").nullable().optional(),
  body: z.string().trim().min(1, "Write something first.").max(5000, "Use at most 5000 characters."),
  category: z.enum(CATEGORIES).nullable().optional(),
  isImportant: z.boolean().optional(),
});

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Write a comment first.").max(1000, "Use at most 1000 characters."),
});

export const pinSchema = z.object({ pinned: z.boolean() });

export const commentInclude = { author: { include: { department: true, role: true } } } satisfies Prisma.CommentInclude;
type CommentRow = Prisma.CommentGetPayload<{ include: typeof commentInclude }>;

export function toCommentDTO(row: CommentRow, user: SessionUser): CommentDTO {
  return {
    id: row.id,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
    author: { id: row.author.id, fullName: row.author.fullName, role: ROLE_LABEL[row.author.role.name], department: row.author.department?.name ?? null },
    // Developer and Admin can delete any comment; Employee cannot delete (they cannot comment either).
    canDelete: can({ id: user.id, role: user.role }, "comment:delete"),
  };
}
