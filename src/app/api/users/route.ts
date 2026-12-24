import { NextResponse } from "next/server";
import { ApiError, readJson, withApi } from "@/lib/api";
import { logActivity } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/guards";
import { hashPassword } from "@/lib/password";
import { can } from "@/lib/permissions";
import { assertSameOrigin, clientIp } from "@/lib/security";
import { createUserSchema, generateTempPassword } from "@/lib/users";

// Creates an account with a one-time temporary password. The person must change it at first sign-in.
export const POST = withApi(async (req) => {
  assertSameOrigin(req);
  const actor = await requirePermission("user:manage");
  const input = createUserSchema.parse(await readJson(req));

  if (input.role === "DEVELOPER" && !can(actor, "user:create_developer")) {
    throw new ApiError(403, "Only a Developer can create a Developer account.");
  }

  const [emailTaken, idTaken, roleRow] = await Promise.all([
    db.user.findUnique({ where: { email: input.email }, select: { id: true } }),
    db.user.findUnique({ where: { employeeId: input.employeeId }, select: { id: true } }),
    db.role.findUnique({ where: { name: input.role } }),
  ]);
  if (emailTaken) throw new ApiError(409, "That email is already in use.", { email: ["That email is already in use."] });
  if (idTaken) throw new ApiError(409, "That employee ID is already in use.", { employeeId: ["That employee ID is already in use."] });
  if (!roleRow) throw new ApiError(400, "Unknown role.");

  if (input.departmentId) {
    const dept = await db.department.findUnique({ where: { id: input.departmentId }, select: { id: true } });
    if (!dept) throw new ApiError(400, "Unknown department.");
  }

  const tempPassword = input.tempPassword ?? generateTempPassword();
  const created = await db.user.create({
    data: {
      employeeId: input.employeeId,
      email: input.email,
      fullName: input.fullName,
      position: input.position ?? null,
      departmentId: input.departmentId ?? null,
      roleId: roleRow.id,
      passwordHash: await hashPassword(tempPassword),
      mustChangePassword: true,
      isActive: true,
      createdById: actor.id,
    },
    select: { id: true },
  });

  await logActivity({
    actorId: actor.id,
    action: "user.create",
    entityType: "user",
    entityId: created.id,
    metadata: { role: input.role, employeeId: input.employeeId },
    ipAddress: clientIp(req),
  });
  return NextResponse.json({ id: created.id, tempPassword }, { status: 201 });
});
