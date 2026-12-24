import { PrismaClient, RoleName } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();
const isProd = process.env.NODE_ENV === "production";

function seedPassword(envKey: string, devDefault: string): string {
  const fromEnv = process.env[envKey];
  if (fromEnv) return fromEnv;
  if (isProd) throw new Error(`${envKey} must be set when seeding in production.`);
  return devDefault;
}

const hash = (plain: string) => argon2.hash(plain, { type: argon2.argon2id });

async function main() {
  // Roles
  const roleDefs: { name: RoleName; description: string }[] = [
    { name: "DEVELOPER", description: "Full system access" },
    { name: "ADMIN", description: "Content and community management" },
    { name: "EMPLOYEE", description: "Read-only access to company content" },
  ];
  const roles: Record<string, number> = {};
  for (const r of roleDefs) {
    const row = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: r,
    });
    roles[r.name] = row.id;
  }

  // Departments
  const deptNames = ["ADMIN", "HUMAN RESOURCE", "PURCHASING", "MECHANICAL", "WAREHOUSE", "QCA-QC", "QCA-QA", "QCA-RND", "PRODUCTION", "KAIZEN", "ELECTRICAL", "E-SYSTEM DEV"];
  const depts: Record<string, number> = {};
  for (const name of deptNames) {
    const row = await prisma.department.upsert({ where: { name }, update: {}, create: { name } });
    depts[name] = row.id;
  }

  // Demo accounts (update: {} so re-seeding never resets a changed password)
  const demo = [
    { employeeId: "AG-0001", email: "developer@atlanticgrains.com", fullName: "Demo Developer", position: "Systems Developer", role: "DEVELOPER", dept: "E-SYSTEM DEV", password: seedPassword("SEED_DEVELOPER_PASSWORD", "Dev@Atlantic2026!") },
  ];

  for (const u of demo) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        employeeId: u.employeeId,
        email: u.email,
        fullName: u.fullName,
        position: u.position,
        passwordHash: await hash(u.password),
        roleId: roles[u.role],
        departmentId: depts[u.dept],
        isActive: true,
        mustChangePassword: true,
      },
    });
  }

  console.log("Seed complete: 3 roles, %d departments, 1 demo account.", deptNames.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
