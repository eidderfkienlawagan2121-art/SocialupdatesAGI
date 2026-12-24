"use client";

import Avatar from "@/components/Avatar";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ROLE_LABEL } from "@/lib/permissions";
import { ROLE_OPTIONS, type DepartmentOption, type RoleOption, type UserDTO } from "@/lib/user-meta";

type Props = { users: UserDTO[]; departments: DepartmentOption[]; currentUserId: string };
type Editing = { mode: "create" } | { mode: "edit"; user: UserDTO } | null;

const ROLE_STYLE: Record<RoleOption, string> = {
  DEVELOPER: "bg-lime-100 text-lime-800",
  ADMIN: "bg-emerald-100 text-emerald-800",
  EMPLOYEE: "bg-slate-100 text-slate-700",
};

const field = "w-full rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200";

function firstError(data: { error?: string; fieldErrors?: Record<string, string[] | undefined> }, fallback: string) {
  const fieldMsg = data.fieldErrors ? Object.values(data.fieldErrors).flat().filter(Boolean)[0] : null;
  return fieldMsg || data.error || fallback;
}

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }) : "Never";

export default function UserManager({ users, departments, currentUserId }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | RoleOption>("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");
  const [editing, setEditing] = useState<Editing>(null);
  const [secret, setSecret] = useState<{ name: string; password: string; created: boolean } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter === "active" && !u.isActive) return false;
      if (statusFilter === "inactive" && u.isActive) return false;
      if (!term) return true;
      return [u.fullName, u.email, u.employeeId, u.departmentName ?? "", ROLE_LABEL[u.role]].some((v) => v.toLowerCase().includes(term));
    });
  }, [users, q, roleFilter, statusFilter]);

  async function call(url: string, method: string, body?: unknown) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }

  async function toggleActive(u: UserDTO) {
    const verb = u.isActive ? "Deactivate" : "Reactivate";
    if (!window.confirm(`${verb} ${u.fullName}?${u.isActive ? " They will be signed out immediately." : ""}`)) return;
    setBusyId(u.id);
    setNotice(null);
    const { ok, data } = await call(`/api/users/${u.id}`, "PATCH", { isActive: !u.isActive });
    setBusyId(null);
    if (!ok) return setNotice(firstError(data, "Could not update the account."));
    router.refresh();
  }

  async function unlock(u: UserDTO) {
    setBusyId(u.id);
    setNotice(null);
    const { ok, data } = await call(`/api/users/${u.id}`, "PATCH", { unlock: true });
    setBusyId(null);
    if (!ok) return setNotice(firstError(data, "Could not unlock the account."));
    router.refresh();
  }

  async function resetPassword(u: UserDTO) {
    if (!window.confirm(`Reset the password for ${u.fullName}? They will be signed out and must set a new password.`)) return;
    setBusyId(u.id);
    setNotice(null);
    const { ok, data } = await call(`/api/users/${u.id}/reset-password`, "POST");
    setBusyId(null);
    if (!ok) return setNotice(firstError(data, "Could not reset the password."));
    setSecret({ name: u.fullName, password: data.tempPassword, created: false });
    router.refresh();
  }

  const isLocked = (u: UserDTO) => !!u.lockedUntil && new Date(u.lockedUntil) > new Date();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, ID, department or role" className={`${field} min-w-0 flex-1 sm:max-w-xs`} />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as "" | RoleOption)} className={`${field} w-auto`}>
          <option value="">All roles</option>
          {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "" | "active" | "inactive")} className={`${field} w-auto`}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>
        <button onClick={() => setEditing({ mode: "create" })} className="ml-auto rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">
          Add user
        </button>
      </div>

      {notice && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{notice}</p>}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-emerald-900/10">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No accounts match your filters.</p>
        ) : (
          <ul className="divide-y divide-emerald-900/10">
            {filtered.map((u) => (
              <li key={u.id} className={`flex flex-wrap items-center gap-3 p-4 ${u.isActive ? "" : "bg-slate-50"}`}>
                <Avatar userId={u.id} name={u.fullName} className={`h-11 w-11 text-sm ${u.isActive ? "bg-emerald-700 text-white" : "bg-slate-300 text-slate-600"}`} />
                <div className="min-w-0 flex-1 basis-56">
                  <p className="truncate text-sm font-semibold text-emerald-950">
                    {u.fullName}
                    {u.id === currentUserId && <span className="ml-1.5 text-xs font-normal text-slate-400">(you)</span>}
                  </p>
                  <p className="truncate text-xs text-slate-500">{u.email} · {u.employeeId}</p>
                  <p className="truncate text-xs text-slate-500">{u.departmentName ?? "No department"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLE[u.role]}`}>{ROLE_LABEL[u.role]}</span>
                  {!u.isActive && <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Deactivated</span>}
                  {isLocked(u) && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Locked</span>}
                </div>
                <p className="hidden w-40 text-xs text-slate-500 xl:block">Last sign-in: {when(u.lastLoginAt)}</p>
                <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                  <button onClick={() => setEditing({ mode: "edit", user: u })} className="rounded-lg px-2.5 py-1.5 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-50">Edit</button>
                  {u.id !== currentUserId && (
                    <>
                      <button disabled={busyId === u.id} onClick={() => resetPassword(u)} className="rounded-lg px-2.5 py-1.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-50">Reset password</button>
                      {isLocked(u) && <button disabled={busyId === u.id} onClick={() => unlock(u)} className="rounded-lg px-2.5 py-1.5 text-amber-800 ring-1 ring-amber-200 hover:bg-amber-50 disabled:opacity-50">Unlock</button>}
                      <button disabled={busyId === u.id} onClick={() => toggleActive(u)} className={`rounded-lg px-2.5 py-1.5 ring-1 disabled:opacity-50 ${u.isActive ? "text-red-600 ring-red-200 hover:bg-red-50" : "text-emerald-700 ring-emerald-200 hover:bg-emerald-50"}`}>
                        {u.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-500">{filtered.length} of {users.length} accounts</p>

      {editing && (
        <UserForm
          key={editing.mode === "edit" ? editing.user.id : "new"}
          editing={editing}
          takenEmails={users.map((u) => u.email.toLowerCase())}
          departments={departments}
          onClose={() => setEditing(null)}
          onSaved={(result) => {
            setEditing(null);
            if (result) setSecret(result);
            router.refresh();
          }}
        />
      )}

      {secret && (
        <Modal title={secret.created ? "Account created" : "Password reset"} onClose={() => setSecret(null)}>
          <p className="text-sm text-slate-600">
            Give this temporary password to <strong>{secret.name}</strong>. It is shown only once. They will be asked to choose a new password when they sign in.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
            <code className="flex-1 select-all break-all font-mono text-base text-emerald-950">{secret.password}</code>
            <button onClick={() => navigator.clipboard?.writeText(secret.password)} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">Copy</button>
          </div>
          <div className="mt-5 text-right">
            <button onClick={() => setSecret(null)} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">Done</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fade-in fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-emerald-950/50 p-4 backdrop-blur-sm sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="pop-in w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-emerald-900/10">
        <h2 className="mb-4 text-lg font-semibold text-emerald-950">{title}</h2>
        {children}
      </div>
    </div>
  );
}

// "Juan Dela Cruz" becomes juan.dela.cruz@atlanticgrains.com (a number is added if already used).
function emailFor(name: string, taken: string[]) {
  const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, ".");
  if (!base) return "";
  let email = `${base}@atlanticgrains.com`;
  for (let n = 2; taken.includes(email); n++) email = `${base}${n}@atlanticgrains.com`;
  return email;
}

// Random 14-character password; look-alike characters are left out.
function newTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const random = crypto.getRandomValues(new Uint32Array(12));
  const digit = 2 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 8);
  return `A${Array.from(random, (n) => chars[n % chars.length]).join("")}${digit}`;
}

function UserForm({ editing, departments, takenEmails, onClose, onSaved }: {
  takenEmails: string[];
  editing: NonNullable<Editing>;
  departments: DepartmentOption[];
  onClose: () => void;
  onSaved: (secret: { name: string; password: string; created: boolean } | null) => void;
}) {
  const user = editing.mode === "edit" ? editing.user : null;
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [employeeId, setEmployeeId] = useState(user?.employeeId ?? "");
  const [departmentId, setDepartmentId] = useState<string>(user?.departmentId ? String(user.departmentId) : "");
  const [role, setRole] = useState<RoleOption>(user?.role ?? "EMPLOYEE");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailEdited, setEmailEdited] = useState(false);
  const [tempPassword, setTempPassword] = useState(() => (user ? "" : newTempPassword()));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const body = {
        fullName,
        departmentId: departmentId ? Number(departmentId) : null,
        role,
        ...(user ? {} : { email, employeeId, tempPassword }),
      };
      const res = await fetch(user ? `/api/users/${user.id}` : "/api/users", {
        method: user ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(firstError(data, "Could not save the account."));
      onSaved(user ? null : { name: fullName, password: data.tempPassword, created: true });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={user ? "Edit account" : "Add user"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-xs font-medium text-slate-600">Full name
          <input value={fullName} onChange={(e) => {
            setFullName(e.target.value);
            if (!user && !emailEdited) setEmail(emailFor(e.target.value, takenEmails));
          }} maxLength={120} className={`${field} mt-1`} />
        </label>
        {!user && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600">Email
              <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setEmailEdited(e.target.value !== ""); }} maxLength={254} className={`${field} mt-1`} />
            </label>
            <label className="block text-xs font-medium text-slate-600">Employee ID
              <input value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} maxLength={32} placeholder="AG-0004" className={`${field} mt-1`} />
            </label>
          </div>
        )}
        {!user && (
          <label className="block text-xs font-medium text-slate-600">Temporary password
            <span className="mt-1 flex gap-2">
              <input value={tempPassword} onChange={(e) => setTempPassword(e.target.value)} maxLength={128} autoComplete="off" className={`${field} font-mono`} />
              <button type="button" onClick={() => setTempPassword(newTempPassword())} className="shrink-0 rounded-lg px-3 text-sm text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-50">New</button>
            </span>
          </label>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-slate-600">Department
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={`${field} mt-1`}>
              <option value="">No department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600">Role
            <select value={role} onChange={(e) => setRole(e.target.value as RoleOption)} className={`${field} mt-1`}>
              {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
          </label>
        </div>
        {user && user.role !== role && <p className="text-xs text-amber-700">Changing the role signs this person out so the new access applies right away.</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
          <button disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
            {busy ? "Saving…" : user ? "Save changes" : "Create account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
