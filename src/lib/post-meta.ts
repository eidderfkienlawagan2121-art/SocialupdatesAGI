// Plain constants and types shared by server and client code. No runtime Prisma import here.
export const POST_TYPES = ["POST", "ANNOUNCEMENT", "UPDATE"] as const;
export const CATEGORIES = ["GENERAL", "HR", "OPERATIONS", "EVENTS", "REMINDER", "EMERGENCY"] as const;

export type PostTypeName = (typeof POST_TYPES)[number];
export type CategoryName = (typeof CATEGORIES)[number];

export const TYPE_LABEL: Record<PostTypeName, string> = {
  POST: "Post",
  ANNOUNCEMENT: "Announcement",
  UPDATE: "Update",
};

export const CATEGORY_LABEL: Record<CategoryName, string> = {
  GENERAL: "General",
  HR: "HR",
  OPERATIONS: "Operations",
  EVENTS: "Events",
  REMINDER: "Reminders",
  EMERGENCY: "Emergency",
};

// Full class names so Tailwind can see them.
export const CATEGORY_STYLE: Record<CategoryName, string> = {
  GENERAL: "bg-slate-100 text-slate-700",
  HR: "bg-purple-100 text-purple-700",
  OPERATIONS: "bg-sky-100 text-sky-700",
  EVENTS: "bg-emerald-100 text-emerald-700",
  REMINDER: "bg-amber-100 text-amber-800",
  EMERGENCY: "bg-red-100 text-red-700",
};

// Upload limits (enforced again on the server).
export const MAX_FILES = 4;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const ACCEPT_ATTR = "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm";

export const REACTIONS = ["LIKE", "HEART", "HAHA", "CRY"] as const;
export type ReactionName = (typeof REACTIONS)[number];
export const REACTION_META: Record<ReactionName, { emoji: string; label: string }> = {
  LIKE: { emoji: "👍", label: "Like" },
  HEART: { emoji: "❤️", label: "Heart" },
  HAHA: { emoji: "😆", label: "Haha" },
  CRY: { emoji: "😢", label: "Cry" },
};

export type PostDTO = {
  id: string;
  type: PostTypeName;
  category: CategoryName | null;
  title: string | null;
  body: string;
  isImportant: boolean;
  pinnedAt: string | null;
  publishedAt: string;
  updatedAt: string;
  author: { id: string; fullName: string; role: string; department: string | null };
  media: { id: string; kind: "IMAGE" | "VIDEO" }[];
  canEdit: boolean;
  canDelete: boolean;
  canPin: boolean;
  canComment: boolean;
  commentCount: number;
  reactionCounts: Record<ReactionName, number>;
  canSeeReactors: boolean;
  audience: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectReason: string | null;
  myReaction: ReactionName | null;
};

export type CommentDTO = {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; fullName: string; role: string; department: string | null };
  canDelete: boolean;
};

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function feedHref(f: { type?: string; category?: string }) {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type);
  if (f.category) q.set("category", f.category);
  const s = q.toString();
  return s ? `/home?${s}` : "/home";
}
