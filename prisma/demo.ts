// Sample content for presentations and testing. Development only.
//   npx tsx prisma/demo.ts            add (running it again starts the sample data over with fresh dates)
//   npx tsx prisma/demo.ts --remove   delete only the sample data
// Every sample record has an id that starts with "demo-", so real accounts and posts are never touched.
import { PrismaClient, type NotificationType, type PostCategory, type PostStatus, type PostType, type ReactionType, type RoleName } from "@prisma/client";
import argon2 from "argon2";
import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";

const db = new PrismaClient();
const mine = { id: { startsWith: "demo-" } };
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const ago = (days: number) => new Date(Date.now() - days * DAY);
// A whole hour, Philippine time (UTC+8), a number of days from today.
const at = (days: number, hour: number) => {
  const today = Math.floor((Date.now() + 8 * HOUR) / DAY) * DAY;
  return new Date(today + days * DAY + (hour - 8) * HOUR);
};
const uid = (n: number) => `demo-user-${n}`;

type Person = [name: string, position: string, department: string, role: RoleName, inactive?: boolean];
const PEOPLE: Person[] = [
  ["Maria Santos", "HR Manager", "HUMAN RESOURCE", "ADMIN"], // 0
  ["Jose Reyes", "Plant Supervisor", "PRODUCTION", "EMPLOYEE"], // 1
  ["Angela Cruz", "Accountant", "ADMIN", "ADMIN"], // 2
  ["Mark Villanueva", "Logistics Coordinator", "WAREHOUSE", "EMPLOYEE"], // 3
  ["Grace Mendoza", "Purchasing Officer", "PURCHASING", "EMPLOYEE"], // 4
  ["Paolo Garcia", "IT Support", "E-SYSTEM DEV", "EMPLOYEE"], // 5
  ["Ramil Bautista", "Senior Mechanic", "MECHANICAL", "EMPLOYEE"], // 6
  ["Liza Aquino", "QC Analyst", "QCA-QC", "EMPLOYEE"], // 7
  ["Dennis Flores", "QA Officer", "QCA-QA", "EMPLOYEE"], // 8
  ["Karen Lopez", "Product Researcher", "QCA-RND", "EMPLOYEE"], // 9
  ["Noel Castillo", "Kaizen Facilitator", "KAIZEN", "EMPLOYEE"], // 10
  ["Arnel Domingo", "Electrician", "ELECTRICAL", "EMPLOYEE"], // 11
  ["Joy Ramos", "Machine Operator", "PRODUCTION", "EMPLOYEE"], // 12
  ["Carlo Navarro", "Warehouse Staff", "WAREHOUSE", "EMPLOYEE", true], // 13, deactivated
];

type Sample = {
  by: number; days: number; body: string;
  type?: PostType; category?: PostCategory; title?: string; important?: boolean; pinned?: boolean;
  only?: string[]; photos?: string[]; status?: PostStatus; reason?: string;
  reactions?: ReactionType[]; comments?: [by: number, text: string][];
};
const POSTS: Sample[] = [
  // Announcements
  { by: 0, days: 0.1, type: "ANNOUNCEMENT", category: "EMERGENCY", important: true, title: "Fire drill: go to the assembly area when the alarm sounds", body: "This is a planned drill for all departments. Stop your work safely, use the nearest exit, and wait at the assembly area until your supervisor has checked your name.", reactions: ["LIKE", "LIKE", "LIKE", "HEART"], comments: [[1, "Noted. Production team is informed."], [3, "Warehouse is ready."]] },
  { by: 0, days: 1.2, type: "ANNOUNCEMENT", category: "HR", pinned: true, title: "Holiday schedule for year-end", body: "Please check your shift schedule for the holidays with your supervisor. HR is open for questions until the last working day of the year.", reactions: ["HEART", "HEART", "LIKE", "LIKE", "LIKE", "HEART"], comments: [[4, "Thank you po, Ma'am Maria!"], [12, "Kailan po lalabas ang final na schedule?"], [0, "It will be posted this week."]] },
  { by: 2, days: 2.4, type: "ANNOUNCEMENT", category: "GENERAL", title: "New visitor log at the main gate", body: "All visitors must sign the new log and wear a visitor ID at all times. Please tell your suppliers and guests before they arrive.", reactions: ["LIKE", "LIKE"] },
  { by: 0, days: 4.1, type: "ANNOUNCEMENT", category: "REMINDER", title: "Update your emergency contacts", body: "Kindly send HR your latest emergency contact details. It only takes two minutes.", reactions: ["LIKE", "LIKE", "LIKE"], comments: [[9, "Done po."]] },
  { by: 0, days: 5.3, type: "ANNOUNCEMENT", category: "OPERATIONS", title: "Monthly safety briefing", body: "Please join the safety briefing before the start of your shift, and bring your PPE. The new safety poster is attached.", only: ["PRODUCTION", "WAREHOUSE", "MECHANICAL", "ELECTRICAL"], photos: ["safety-poster.jpg"], reactions: ["LIKE", "LIKE", "LIKE", "LIKE"] },
  // Updates
  { by: 2, days: 0.3, type: "UPDATE", category: "OPERATIONS", title: "Line 2 maintenance completed", body: "Preventive maintenance on Line 2 is finished and production is back to normal. Thank you to the Mechanical and Electrical teams!", reactions: ["LIKE", "HEART", "LIKE", "LIKE", "HEART"], comments: [[6, "Salamat sa buong team!"], [11, "Good job, everyone."]] },
  { by: 0, days: 1.6, type: "UPDATE", category: "HR", important: true, title: "New ID policy starts next month", body: "Company IDs must be worn inside the plant at all times. If your ID is lost or damaged, please request a new one from HR this week.", reactions: ["LIKE", "LIKE"], comments: [[8, "Saan po kukuha ng request form?"], [0, "At the HR office, or message me here."]] },
  { by: 2, days: 3.5, type: "UPDATE", category: "EVENTS", title: "Photos from the team lunch", body: "Thank you to everyone who joined. See you at the next one!", photos: ["team.jpg", "silos.jpg"], reactions: ["HEART", "HEART", "HAHA", "HEART", "LIKE", "HEART"], comments: [[12, "Ang saya! Uulitin natin ito."], [5, "Busog na busog kami, haha!"]] },
  // Normal posts
  { by: 5, days: 0.05, body: "Reminder from IT: lock your screen when you leave your desk. Small habit, big help.", reactions: ["LIKE", "LIKE", "HAHA"], comments: [[4, "Guilty ako dito, haha. Noted!"]] },
  { by: 3, days: 0.6, body: "Smooth dispatch today. Great teamwork between the warehouse and the drivers!", photos: ["warehouse.jpg"], reactions: ["LIKE", "HEART", "LIKE", "LIKE"], comments: [[1, "Galing! Salamat, Mark."]] },
  { by: 1, days: 1.9, body: "Good morning from the plant! Ang ganda ng sunrise kanina.", photos: ["silos.jpg"], reactions: ["HEART", "HEART", "HEART", "LIKE", "LIKE"], comments: [[9, "Ganda! Pang-wallpaper."]] },
  { by: 10, days: 2.8, body: "Kaizen idea of the week: color-coded labels on the tool racks. Finding the right tool now takes seconds. May idea ka rin ba? Comment below!", reactions: ["LIKE", "LIKE", "LIKE", "HEART"], comments: [[6, "Malaking tulong ito sa amin."], [11, "Sana sa electrical room din."], [10, "Sige, isusunod natin!"]] },
  { by: 4, days: 3.9, body: "Friendly reminder to send purchase requests before Thursday noon so we can process them within the week.", reactions: ["LIKE"] },
  { by: 9, days: 6.2, body: "We tested three new flour blends today. Exciting results, more details soon!", reactions: ["LIKE", "HEART", "HEART"], comments: [[7, "Looking forward to it!"]] },
  { by: 12, days: 9, body: "Last day of training today. Thank you to all my mentors in Production!", reactions: ["HEART", "HEART", "LIKE", "CRY"], comments: [[1, "Welcome to the team, Joy!"]] },
  // Department posts
  { by: 7, days: 1.1, only: ["QCA-QC", "QCA-QA", "QCA-RND"], body: "The moisture meter has been calibrated and is ready to use. Please log your readings on the new form.", reactions: ["LIKE", "LIKE"] },
  { by: 6, days: 2.2, only: ["MECHANICAL"], body: "Spare belts for the conveyor have arrived. They are on shelf B, second row.", reactions: ["LIKE"] },
  { by: 5, days: 4.6, only: ["E-SYSTEM DEV"], body: "Backup test finished without errors. Next check is in two weeks.", reactions: ["LIKE"] },
  // Waiting for approval, and one that was not approved
  { by: 12, days: 0.08, status: "PENDING", category: "EVENTS", body: "Sino ang gustong sumali sa basketball tuning game sa Sabado? Kulang pa kami ng dalawa!" },
  { by: 3, days: 0.2, status: "PENDING", only: ["WAREHOUSE", "PURCHASING"], photos: ["warehouse.jpg"], body: "Proposed new layout for the receiving area. Please check if this works for deliveries." },
  { by: 11, days: 0.4, status: "PENDING", category: "REMINDER", body: "Please unplug chargers and fans before going home." },
  { by: 4, days: 3, status: "REJECTED", reason: "Please post this in the Purchasing department only.", body: "Price list from our supplier for this month." },
];

// [created by, title, location, days from now, start hour, length in hours, description]
const EVENTS: [number, string, string, number, number, number, string][] = [
  [0, "Company year-end gathering", "Main hall", 5, 15, 4, "Food, games and recognition. Everyone is invited."],
  [2, "Blood donation drive", "Clinic, ground floor", 9, 8, 4, "Please eat breakfast and get enough sleep before donating."],
  [0, "Safety and first-aid training", "Training room", 14, 9, 3, "Open to all departments. Limited to 30 seats."],
  [2, "Quarterly town hall", "Conference room", 21, 13, 2, "Company updates and open questions."],
  [0, "Team lunch", "Canteen", -4, 12, 1, "Thank you to everyone who joined."],
  [2, "Kaizen awarding", "Main hall", -12, 14, 2, "Recognition of the best ideas of the quarter."],
];

const uploadDir = () => path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./storage/uploads");
const photoKey = (id: string) => `${createHash("md5").update(id).digest("hex")}.jpg`;

async function remove() {
  // Includes anything posted later while signed in as a sample person.
  const byMine = { author: mine };
  const media = await db.postMedia.findMany({ where: { post: { OR: [mine, byMine] } }, select: { storageKey: true } });
  const people = await db.user.findMany({ where: mine, select: { avatarKey: true } });
  await db.$transaction([
    db.notification.deleteMany({ where: mine }),
    db.activityLog.deleteMany({ where: { OR: [mine, { actor: mine }] } }),
    db.seenItem.deleteMany({ where: { OR: [{ userId: { startsWith: "demo-" } }, { itemId: { startsWith: "demo-" } }] } }),
    db.event.deleteMany({ where: { OR: [mine, { createdBy: mine }] } }),
    db.post.deleteMany({ where: { OR: [mine, byMine] } }),
    db.comment.deleteMany({ where: byMine }),
    db.user.deleteMany({ where: mine }),
  ]);
  const files = [...media.map((m) => m.storageKey), ...people.flatMap((p) => p.avatarKey ?? [])];
  await Promise.all(files.map((f) => fs.unlink(path.join(uploadDir(), f)).catch(() => {})));
}

async function add() {
  const roles = new Map((await db.role.findMany()).map((r) => [r.name, r.id]));
  const depts = new Map((await db.department.findMany()).map((d) => [d.name, d.id]));
  // Stop on a missing department: a post without one would be visible to everyone.
  const dept = (name: string) => {
    const id = depts.get(name);
    if (!id) throw new Error(`Department "${name}" not found. Run "npx prisma migrate deploy" first.`);
    return id;
  };
  [...PEOPLE.map((p) => p[2]), ...POSTS.flatMap((p) => p.only ?? [])].forEach(dept);
  await remove();

  // Random password that is never shown. To sign in as a sample person, use Users > Reset password.
  const passwordHash = await argon2.hash(randomBytes(32).toString("hex"), { type: argon2.argon2id });
  await db.user.createMany({
    data: PEOPLE.map(([fullName, position, department, role, inactive], i) => ({
      id: uid(i), fullName, position, passwordHash,
      employeeId: `DEMO-${100 + i}`,
      email: `${fullName.toLowerCase().replace(/ /g, ".")}@demo.invalid`,
      roleId: roles.get(role)!,
      departmentId: dept(department),
      isActive: !inactive,
      hideContactInfo: i === 9,
      lastLoginAt: ago(inactive ? 40 : 0.1 + i * 0.15),
      createdAt: ago(20 + i * 9),
    })),
  });

  await fs.mkdir(uploadDir(), { recursive: true });
  const active = PEOPLE.map((_, i) => i).filter((i) => !PEOPLE[i]![4]);
  // Only people who can see a post react to it.
  const canSee = (p: Sample, n: number) => !p.only || p.only.includes(PEOPLE[n]![2]);

  for (const [i, p] of POSTS.entries()) {
    const id = `demo-post-${i}`;
    const when = ago(p.days);
    const media = [];
    for (const [position, file] of (p.photos ?? []).entries()) {
      const storageKey = photoKey(`${id}-${position}`);
      const from = path.join(__dirname, "demo-media", file);
      await fs.copyFile(from, path.join(uploadDir(), storageKey));
      media.push({ kind: "IMAGE" as const, storageKey, mimeType: "image/jpeg", sizeBytes: (await fs.stat(from)).size, position });
    }
    const others = active.filter((n) => n !== p.by && canSee(p, n));
    await db.post.create({
      data: {
        id, authorId: uid(p.by), body: p.body, title: p.title, type: p.type ?? "POST", category: p.category,
        isImportant: p.important ?? false, status: p.status ?? "APPROVED", rejectReason: p.reason,
        pinnedAt: p.pinned ? when : null, pinnedById: p.pinned ? uid(p.by) : null,
        publishedAt: when, createdAt: when,
        departments: { create: (p.only ?? []).map((name) => ({ departmentId: dept(name) })) },
        media: { create: media },
        likes: { create: (p.reactions ?? []).slice(0, others.length).map((reaction, n) => ({ userId: uid(others[(n + i) % others.length]!), reaction })) },
        comments: {
          create: (p.comments ?? []).map(([by, body], n, all) => ({
            id: `demo-comment-${i}-${n}`, authorId: uid(by), body, createdAt: ago(p.days * (1 - (n + 1) / (all.length + 2))),
          })),
        },
      },
    });
  }

  await db.event.createMany({
    data: EVENTS.map(([by, title, location, days, hour, hours, description], i) => ({
      id: `demo-event-${i}`, createdById: uid(by), title, location, description,
      startsAt: at(days, hour), endsAt: at(days, hour + hours), createdAt: ago(3 + Math.max(0, -days)),
    })),
  });

  // The bell of every real account.
  const real = await db.user.findMany({ where: { isActive: true, NOT: mine }, include: { role: true } });
  type Note = [type: NotificationType, title: string, body: string, target: { postId: string } | { eventId: string }, days: number, read: boolean];
  const notes: Note[] = [
    ["IMPORTANT_UPDATE", `Important: ${POSTS[0]!.title}`, POSTS[0]!.body, { postId: "demo-post-0" }, POSTS[0]!.days, false],
    ["UPDATE_POSTED", `New update: ${POSTS[5]!.title}`, POSTS[5]!.body, { postId: "demo-post-5" }, POSTS[5]!.days, false],
    ["ANNOUNCEMENT_PINNED", `Pinned: ${POSTS[1]!.title}`, POSTS[1]!.body, { postId: "demo-post-1" }, POSTS[1]!.days, false],
    ["EVENT_CREATED", `New event: ${EVENTS[0]![1]}`, EVENTS[0]![2], { eventId: "demo-event-0" }, 3, true],
    ["ANNOUNCEMENT_PUBLISHED", `New announcement: ${POSTS[3]!.title}`, POSTS[3]!.body, { postId: "demo-post-3" }, POSTS[3]!.days, true],
  ];
  await db.notification.createMany({
    data: real.flatMap((u) => [
      ...notes,
      ...(u.role.name === "EMPLOYEE" ? [] : POSTS.flatMap((p, i): Note[] => (p.status === "PENDING" ? [["POST_PENDING", "A post is waiting for approval", p.body, { postId: `demo-post-${i}` }, p.days, false]] : []))),
    ].map(([type, title, body, target, days, read], n) => ({
      id: `demo-note-${u.id}-${n}`, userId: u.id, type, title, body: body.slice(0, 200), ...target, createdAt: ago(days), readAt: read ? ago(days / 2) : null,
    }))),
  });

  // Activity logs and the "last 24 hours" numbers on the dashboard.
  type Log = { actor: number; action: string; days: number; entityType?: string; entityId?: string };
  const logs: Log[] = [
    ...active.flatMap((n) => [{ actor: n, action: "auth.login", days: 0.1 + n * 0.06 }, { actor: n, action: "auth.login", days: 1.1 + n * 0.15 }]),
    ...[0.15, 0.16, 2.3].map((days) => ({ actor: 12, action: "auth.login_failed", days })),
    { actor: 7, action: "auth.password_changed", days: 2.6 },
    ...POSTS.map((p, i) => ({ actor: p.by, action: "post.create", days: p.days, entityType: "post", entityId: `demo-post-${i}` })),
    { actor: 0, action: "post.pin", days: 1.2, entityType: "post", entityId: "demo-post-1" },
    { actor: 2, action: "post.reject", days: 2.9, entityType: "post", entityId: `demo-post-${POSTS.length - 1}` },
    ...EVENTS.map(([by, , , days], i) => ({ actor: by, action: "event.create", days: 3 + Math.max(0, -days), entityType: "event", entityId: `demo-event-${i}` })),
  ];
  await db.activityLog.createMany({
    data: logs.map((l, i) => ({ id: `demo-log-${i}`, actorId: uid(l.actor), action: l.action, entityType: l.entityType, entityId: l.entityId, ipAddress: `192.168.1.${20 + l.actor}`, createdAt: ago(l.days) })),
  });

  console.log(`Sample data added: ${PEOPLE.length} people, ${POSTS.length} posts, ${EVENTS.length} events.`);
}

if (process.env.NODE_ENV === "production") {
  console.error("Do not add sample data to a production system.");
  process.exit(1);
}
(process.argv.includes("--remove") ? remove().then(() => console.log("Sample data removed.")) : add())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
