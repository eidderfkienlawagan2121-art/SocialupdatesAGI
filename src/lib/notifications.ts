import type { NotificationType, Prisma } from "@prisma/client";
import { db } from "./db";

// Notifications about posts that were deleted afterwards are hidden everywhere.
export const visibleNotification = (userId: string): Prisma.NotificationWhereInput => ({
  userId,
  OR: [{ postId: null }, { post: { deletedAt: null } }],
});

export const unreadNotification = (userId: string): Prisma.NotificationWhereInput => ({
  ...visibleNotification(userId),
  readAt: null,
});

// Sends one notification to every active account except the person who caused it.
// A failure here must never break the post, pin or event that triggered it.
export async function notifyAll(input: {
  actorId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  postId?: string;
  eventId?: string;
  departmentIds?: number[]; // empty = everyone
}) {
  try {
    const users = await db.user.findMany({
      where: {
        isActive: true,
        id: { not: input.actorId },
        // Department posts only notify those departments (and Developers, who see everything).
        ...(input.departmentIds?.length ? { OR: [{ departmentId: { in: input.departmentIds } }, { role: { name: "DEVELOPER" as const } }] } : {}),
      },
      select: { id: true },
    });
    if (users.length === 0) return;
    await db.notification.createMany({
      data: users.map((u) => ({
        userId: u.id,
        type: input.type,
        title: input.title.slice(0, 200),
        body: input.body ? input.body.slice(0, 200) : null,
        postId: input.postId,
        eventId: input.eventId,
      })),
    });
  } catch (e) {
    console.error("notifyAll failed", e);
  }
}
