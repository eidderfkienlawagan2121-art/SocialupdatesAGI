import Avatar from "@/components/Avatar";
import Link from "next/link";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { ROLE_LABEL } from "@/lib/permissions";

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string; dept?: string }> }) {
  const user = await requirePageUser();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const deptId = Number(sp.dept);

  const [people, departments] = await Promise.all([
    db.user.findMany({
      where: {
        isActive: true,
        ...(q ? { OR: [{ fullName: { contains: q, mode: "insensitive" } }, { department: { name: { contains: q, mode: "insensitive" } } }] } : {}),
        ...(Number.isInteger(deptId) && deptId > 0 ? { departmentId: deptId } : {}),
      },
      include: { department: true, role: true },
      orderBy: { fullName: "asc" },
      take: 200,
    }),
    db.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-xl font-semibold text-emerald-950">People</h1>

      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name or department" className="min-w-0 flex-1 rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400" />
        <select name="dept" defaultValue={Number.isInteger(deptId) && deptId > 0 ? String(deptId) : ""} className="rounded-lg border border-emerald-900/15 bg-white px-2 py-2 text-sm">
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white">Search</button>
      </form>

      {people.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-emerald-900/10">No one found.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {people.map((p) => (
            <Link key={p.id} href={`/people/${p.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-900/10 transition hover:ring-emerald-300">
              <Avatar userId={p.id} name={p.fullName} className="h-11 w-11 bg-emerald-700 text-sm text-white" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-emerald-950">
                  {p.fullName}
                  {p.id === user.id && <span className="ml-1.5 text-xs font-normal text-slate-400">(you)</span>}
                </p>
                <p className="truncate text-xs text-slate-500">{[p.department?.name, ROLE_LABEL[p.role.name]].filter(Boolean).join(" · ")}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
