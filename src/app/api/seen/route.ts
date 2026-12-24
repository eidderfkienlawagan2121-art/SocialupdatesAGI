import { NextResponse } from "next/server";
import { z } from "zod";
import { readJson, withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";
import { assertSameOrigin } from "@/lib/security";

export const POST = withApi(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = z.object({ id: z.string().min(1).max(64) }).parse(await readJson(req));
  await db.seenItem.createMany({ data: [{ userId: user.id, itemId: id }], skipDuplicates: true });
  return NextResponse.json({ ok: true });
});
