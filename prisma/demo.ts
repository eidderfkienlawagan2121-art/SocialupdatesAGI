// Sample content for presentations. Development only.
//   npx tsx prisma/demo.ts            add (safe to run again)
//   npx tsx prisma/demo.ts --remove   delete only the sample data
import { PrismaClient, PostCategory, PostType } from "@prisma/client";
import argon2 from "argon2";
import { randomBytes } from "crypto";

const db = new PrismaClient();
const mine = { id: { startsWith: "demo-" } };
const DAY = 24 * 60 * 60 * 1000;
const ago = (days: number) => new Date(Date.now() - days * DAY);
const ahead = (days: number, hour: number) => {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const PEOPLE = [
  ["Maria Santos", "HR Manager", "Human Resources", "ADMIN"],
  ["Jose Reyes", "Plant Supervisor", "Operations", "EMPLOYEE"],
  ["Angela Cruz", "Accountant", "Finance", "EMPLOYEE"],
  ["Mark Villanueva", "Logistics Coordinator", "Logistics", "EMPLOYEE"],
  ["Grace Mendoza", "Sales Officer", "Sales & Marketing", "EMPLOYEE"],
  ["Paolo Garcia", "IT Support", "Information Technology", "EMPLOYEE"],
] as const;

// [author, type, category, days ago, title, body]
const POSTS: [number, PostType, PostCategory | null, number, string | null, string][] = [
  [0, "ANNOUNCEMENT", "HR", 2, "Holiday schedule for year-end", "Please check your shift schedule for the holidays with your supervisor. HR is open for questions."],
  [1, "ANNOUNCEMENT", "OPERATIONS", 4, "Monthly safety briefing", "All plant staff are asked to join the safety briefing before the start of shift. Bring your PPE."],
  [0, "ANNOUNCEMENT", "REMINDER", 6, "Update your emergency contacts", "Kindly send HR your latest emergency contact details."],
  [1, "UPDATE", "OPERATIONS", 3, "Line 2 maintenance completed", "Preventive maintenance on Line 2 is finished and production is back to normal. Thank you, team."],
  [5, "POST", null, 1, null, "Reminder from IT: lock your screen when you leave your desk. Small habit, big help."],
  [3, "POST", null, 2, null, "Smooth dispatch today. Great teamwork between the warehouse and the drivers!"],
  [4, "POST", null, 5, null, "Happy to share that we welcomed new customers this month. Thanks to everyone who helped."],
  [2, "POST", null, 7, null, "Friendly reminder to submit your reimbursement forms early so we can process them on time."],
];

const COMMENTS = ["Noted, thank you!", "Great job, team!", "Thanks for the reminder."];

// [title, location, days from now, hour, description]
const EVENTS: [string, string, number, number, string][] = [
  ["Company year-end gathering", "Main hall", 5, 15, "Food, games and recognition."],
  ["Safety and first-aid training", "Training room", 14, 9, "Open to all departments."],
  ["Quarterly town hall", "Conference room", 21, 13, "Company updates and open questions."],
];

async function remove() {
  await db.event.deleteMany({ where: mine });
  await db.post.deleteMany({ where: mine });
  await db.comment.deleteMany({ where: { author: mine } });
  await db.user.deleteMany({ where: mine });
  console.log("Sample data removed.");
}

async function add() {
  const roles = await db.role.findMany();
  const depts = await db.department.findMany();
  // Random password that is never shown, so nobody can sign in as a sample person.
  const passwordHash = await argon2.hash(randomBytes(32).toString("hex"), { type: argon2.argon2id });

  for (const [i, [fullName, position, dept, role]] of PEOPLE.entries()) {
    const id = `demo-user-${i}`;
    await db.user.upsert({
      where: { id },
      update: {},
      create: {
        id, fullName, position, passwordHash,
        employeeId: `DEMO-${100 + i}`,
        email: `${fullName.toLowerCase().replace(/ /g, ".")}@demo.invalid`,
        roleId: roles.find((r) => r.name === role)!.id,
        departmentId: depts.find((d) => d.name === dept)?.id ?? null,
      },
    });
  }

  for (const [i, [author, type, category, days, title, body]] of POSTS.entries()) {
    const id = `demo-post-${i}`;
    await db.post.upsert({
      where: { id },
      update: {},
      create: { id, authorId: `demo-user-${author}`, type, category, title, body, publishedAt: ago(days), createdAt: ago(days) },
    });
    const others = PEOPLE.map((_, n) => n).filter((n) => n !== author);
    await db.postLike.createMany({
      data: others.slice(0, 2 + (i % 4)).map((n) => ({ postId: id, userId: `demo-user-${n}` })),
      skipDuplicates: true,
    });
    const commentId = `demo-comment-${i}`;
    await db.comment.upsert({
      where: { id: commentId },
      update: {},
      create: { id: commentId, postId: id, authorId: `demo-user-${others[i % others.length]}`, body: COMMENTS[i % COMMENTS.length]!, createdAt: ago(days - 0.5) },
    });
  }

  for (const [i, [title, location, days, hour, description]] of EVENTS.entries()) {
    const id = `demo-event-${i}`;
    await db.event.upsert({
      where: { id },
      update: {},
      create: { id, title, location, description, startsAt: ahead(days, hour), createdById: "demo-user-0", createdAt: ago(3) },
    });
  }
  console.log("Sample data added.");
}

if (process.env.NODE_ENV === "production") {
  console.error("Do not add sample data to a production system.");
  process.exit(1);
}
(process.argv.includes("--remove") ? remove() : add())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
