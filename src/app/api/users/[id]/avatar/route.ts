import { promises as fs } from "fs";
import { ApiError, withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/guards";
import { MIME_BY_EXT, mediaPath } from "@/lib/media";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

// Signed-in users only.
export const GET = withApi<Ctx>(async (req, ctx) => {
  await requirePermission("profile:view");
  const { id } = await ctx.params;
  const user = await db.user.findUnique({ where: { id }, select: { avatarKey: true } });
  if (!user?.avatarKey) throw new ApiError(404, "No picture.");

  // Always revalidate, so a new picture shows right away.
  const headers = { ETag: `"${user.avatarKey}"`, "Cache-Control": "private, no-cache" };
  if (req.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers });

  const data = await fs.readFile(mediaPath(user.avatarKey)).catch(() => null);
  if (!data) throw new ApiError(404, "No picture.");
  return new Response(new Uint8Array(data), {
    headers: { ...headers, "Content-Type": MIME_BY_EXT[user.avatarKey.split(".").pop()!]!, "X-Content-Type-Options": "nosniff" },
  });
});
