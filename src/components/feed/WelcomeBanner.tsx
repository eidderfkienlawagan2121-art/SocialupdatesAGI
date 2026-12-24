import Link from "next/link";
import { db } from "@/lib/db";
import LiveGreeting from "./LiveGreeting";

const TZ = "Asia/Manila";

export default async function WelcomeBanner({ fullName, departmentId }: { fullName: string; departmentId: number | null }) {
  const now = new Date();
  const [department, event] = await Promise.all([
    departmentId ? db.department.findUnique({ where: { id: departmentId }, select: { name: true } }) : null,
    db.event.findFirst({
      where: { OR: [{ startsAt: { gte: now } }, { endsAt: { gte: now } }] },
      orderBy: { startsAt: "asc" }, // the soonest one
      select: { id: true, title: true, startsAt: true, location: true },
    }),
  ]);
  const part = (options: Intl.DateTimeFormatOptions, date: Date) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...options }).format(date);

  return (
    <section aria-label="Welcome" className="rounded-2xl bg-emerald-800 p-5 shadow-sm">
      <LiveGreeting serverNow={now.getTime()} firstName={fullName.split(" ")[0]} />
      {department && <p className="text-sm text-emerald-200">{department.name}</p>}
      {event && (
        <Link href={`/events#event-${event.id}`} className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-50 p-2.5 hover:bg-white">
          <span className="rounded-lg bg-emerald-200 px-3 py-1 text-center leading-tight text-emerald-950">
            <span className="block text-xl font-bold">{part({ day: "numeric" }, event.startsAt)}</span>
            <span className="block text-xs">{part({ month: "short" }, event.startsAt)}</span>
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-emerald-950">{event.title}</span>
            <span className="block truncate text-xs text-emerald-800">
              {new Intl.DateTimeFormat("en-PH", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(event.startsAt)}
              {event.location ? ` · ${event.location}` : ""}
            </span>
          </span>
        </Link>
      )}
    </section>
  );
}
