import EventCard from "@/components/events/EventCard";
import EventForm from "@/components/events/EventForm";
import { db } from "@/lib/db";
import { eventInclude, toEventDTO } from "@/lib/events";
import { requirePageUser } from "@/lib/guards";
import { can } from "@/lib/permissions";

export default async function EventsPage() {
  const user = await requirePageUser();
  const now = new Date();
  // An event that has started but not ended yet still counts as upcoming.
  const upcomingWhere = { OR: [{ startsAt: { gte: now } }, { endsAt: { gte: now } }] };

  const [upcoming, past] = await Promise.all([
    db.event.findMany({ where: upcomingWhere, include: eventInclude, orderBy: { startsAt: "asc" }, take: 100 }),
    db.event.findMany({ where: { NOT: upcomingWhere }, include: eventInclude, orderBy: { startsAt: "desc" }, take: 20 }),
  ]);
  // Visiting this page clears the red dot of the events shown.
  await db.seenItem.createMany({ data: upcoming.map((e) => ({ userId: user.id, itemId: e.id })), skipDuplicates: true });
  const canCreate = can({ id: user.id, role: user.role }, "event:create");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-semibold text-emerald-950">Events</h1>

      {canCreate && (
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-900/10">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">New event</h2>
          <EventForm />
        </section>
      )}

      <h2 className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Upcoming</h2>
      {upcoming.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-emerald-900/10">No upcoming events.</div>
      ) : (
        <div className="space-y-4">{upcoming.map((e) => <EventCard key={e.id} event={toEventDTO(e, user)} />)}</div>
      )}

      {past.length > 0 && (
        <>
          <h2 className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Past events</h2>
          <div className="space-y-4">{past.map((e) => <EventCard key={e.id} event={toEventDTO(e, user)} past />)}</div>
        </>
      )}
    </div>
  );
}
