import { requirePageUser } from "@/lib/guards";
import { can, ROLE_LABEL } from "@/lib/permissions";

export default async function AccessPage() {
  const user = await requirePageUser();
  const actor = { id: user.id, role: user.role };

  // Computed by the same can() helper the API routes use, so this list shows what the server will actually allow.
  const abilities: [string, boolean][] = [
    ["View posts, announcements, events and profiles", can(actor, "post:view")],
    ["Create posts", can(actor, "post:create")],
    ["Publish posts without approval", can(actor, "post:approve")],
    ["Create announcements and updates", can(actor, "post:approve")],
    ["Comment on posts", can(actor, "comment:create")],
    ["Edit or delete your own posts", can(actor, "post:edit", { ownerId: user.id })],
    ["Edit or delete other people's posts", can(actor, "post:edit", { ownerId: "someone-else" })],
    ["Delete any comment", can(actor, "comment:delete")],
    ["Pin announcements", can(actor, "post:pin")],
    ["Open the admin dashboard", can(actor, "dashboard:admin")],
    ["Manage user accounts and roles", can(actor, "user:manage")],
    ["Create Developer accounts", can(actor, "user:create_developer")],
    ["View system logs and settings", can(actor, "system:manage")],
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-emerald-900/10 lg:col-span-2">
        <h1 className="text-2xl font-semibold text-emerald-950">My access</h1>
        <p className="mt-1 text-sm text-slate-500">
          What {user.fullName} can do, computed by the same permission check the server uses. Handy for testing each role.
        </p>
        <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
          What your role can do
        </h2>
        <ul className="divide-y divide-slate-100">
          {abilities.map(([label, allowed]) => (
            <li key={label} className="flex items-center justify-between py-2.5 text-sm">
              <span className={allowed ? "text-slate-800" : "text-slate-400"}>{label}</span>
              <span className={allowed ? "font-semibold text-emerald-600" : "text-slate-300"}>{allowed ? "Yes" : "No"}</span>
            </li>
          ))}
        </ul>
      </section>

      <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-emerald-900/10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Your account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div><dt className="text-slate-500">Employee ID</dt><dd className="font-medium">{user.employeeId}</dd></div>
          <div><dt className="text-slate-500">Email</dt><dd className="font-medium break-all">{user.email}</dd></div>
          <div><dt className="text-slate-500">Department</dt><dd className="font-medium">{user.department ?? "Not set"}</dd></div>
          <div><dt className="text-slate-500">Department</dt><dd className="font-medium">{user.department ?? "Not set"}</dd></div>
          <div><dt className="text-slate-500">Role</dt><dd className="font-medium">{ROLE_LABEL[user.role]}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
