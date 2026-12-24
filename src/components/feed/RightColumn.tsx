import Link from "next/link";
import TimeAgo from "@/components/TimeAgo";
import { requirePageUser } from "@/lib/guards";
import { audience } from "@/lib/post-access";
import AutoRefresh from "./AutoRefresh";
import SeenLink from "./SeenLink";
import { db } from "@/lib/db";
import { CATEGORY_LABEL, formatWhen } from "@/lib/post-meta";

// Inline style so the height limit works even if the generated CSS is out of date.
const scrollBox: React.CSSProperties = { maxHeight: "11rem", overflowY: "auto" };

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-900/10">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

const Empty = ({ text }: { text: string }) => <p className="text-sm text-slate-400">{text}</p>;

export default async function RightColumn() {
  const user = await requirePageUser();
  const now = new Date();
  const [pinned, events, updates] = await Promise.all([
    db.post.findMany({
      where: { deletedAt: null, AND: [audience(user)], status: "APPROVED", type: "ANNOUNCEMENT" },
      orderBy: { publishedAt: "desc" }, // newest first
      take: 30,
      select: { id: true, authorId: true, title: true, body: true, category: true, pinnedAt: true },
    }),
    db.event.findMany({
      // An event that has started but not ended yet still counts as upcoming (same rule as /events).
      where: { OR: [{ startsAt: { gte: now } }, { endsAt: { gte: now } }] },
      orderBy: { createdAt: "desc" }, // newly added events first
      take: 30,
      select: { id: true, createdById: true, title: true, startsAt: true, location: true },
    }),
    db.post.findMany({
      where: { deletedAt: null, AND: [audience(user)], status: "APPROVED", type: { in: ["UPDATE", "POST"] } },
      orderBy: { publishedAt: "desc" },
      take: 1, // only the newest; it replaces the previous one
      select: { id: true, title: true, body: true, publishedAt: true },
    }),
  ]);

  // Red dots: everyone except Developers, and never on your own items.
  const showDots = user.role !== "DEVELOPER";
  const seenRows = showDots
    ? await db.seenItem.findMany({ where: { userId: user.id, itemId: { in: [...pinned.map((p) => p.id), ...events.map((e) => e.id)] } }, select: { itemId: true } })
    : [];
  const seen = new Set(seenRows.map((r) => r.itemId));
  const unread = (id: string, ownerId: string) => showDots && ownerId !== user.id && !seen.has(id);

  return (
    <div className="space-y-4">
      <AutoRefresh />
      <Card title="Announcements">
        {pinned.length === 0 ? (
          <Empty text="No announcements yet." />
        ) : (
          <ul className="space-y-3 pr-1" style={scrollBox}>
            {pinned.map((p) => (
              <li key={p.id} className="text-sm">
                <SeenLink id={p.id} href={`/posts/${p.id}`} unread={unread(p.id, p.authorId)}>{p.pinnedAt ? "📌 " : ""}{p.title ?? p.body.slice(0, 60)}</SeenLink>
                {p.category && <p className="text-xs text-slate-500">{CATEGORY_LABEL[p.category]}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Upcoming events">
        {events.length === 0 ? (
          <Empty text="No upcoming events." />
        ) : (
          <ul className="space-y-3 pr-1" style={scrollBox}>
            {events.map((e) => (
              <li key={e.id} className="text-sm">
                <SeenLink id={e.id} href={`/events#event-${e.id}`} unread={unread(e.id, e.createdById)}>{e.title}</SeenLink>
                <p className="text-xs text-slate-500" suppressHydrationWarning>
                  {formatWhen(e.startsAt.toISOString())}
                  {e.location ? ` · ${e.location}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Recent posts and updates">
        {updates.length === 0 ? (
          <Empty text="No updates yet." />
        ) : (
          <ul className="space-y-3 pr-1" style={scrollBox}>
            {updates.map((u) => (
              <li key={u.id} className="text-sm">
                <Link href={`/posts/${u.id}`} className="font-medium text-emerald-950 hover:underline">{u.title ?? u.body.slice(0, 60)}</Link>
                <p className="text-xs text-slate-500"><TimeAgo iso={u.publishedAt.toISOString()} /></p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
