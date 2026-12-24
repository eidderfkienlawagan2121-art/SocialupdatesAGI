import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { can } from "./permissions";
import type { SessionUser } from "./session";

// Developers see every department. Others see posts for everyone, their own department, and their own posts.
// Approvers can also open pending posts from any department so they can review them.
export function audience(user: SessionUser): Prisma.PostWhereInput {
  if (user.role === "DEVELOPER") return {};
  const or: Prisma.PostWhereInput[] = [{ departments: { none: {} } }, { authorId: user.id }];
  if (user.departmentId) or.push({ departments: { some: { departmentId: user.departmentId } } });
  if (can({ id: user.id, role: user.role }, "post:approve")) or.push({ status: "PENDING" });
  return { OR: or };
}

// Employees publish without approval only when their own department is the sole audience.
export const onlyOwnDepartment = (user: SessionUser, departmentIds: number[]) =>
  departmentIds.length > 0 && departmentIds.every((id) => id === user.departmentId);

// Filter for opening a single post and anything attached to it.
export const visiblePost = (user: SessionUser): Prisma.PostWhereInput => ({
  AND: [
    audience(user),
    can({ id: user.id, role: user.role }, "post:approve") ? {} : { OR: [{ status: "APPROVED" }, { authorId: user.id }] },
  ],
});

export async function notifyApprovers(actorId: string, postId: string, body: string) {
  try {
    const users = await db.user.findMany({
      where: { isActive: true, id: { not: actorId }, role: { name: { in: ["ADMIN", "DEVELOPER"] } } },
      select: { id: true },
    });
    await db.notification.createMany({
      data: users.map((u) => ({ userId: u.id, type: "POST_PENDING" as const, title: "A post is waiting for approval", body: body.slice(0, 200), postId })),
    });
  } catch (e) {
    console.error("notifyApprovers failed", e);
  }
}
