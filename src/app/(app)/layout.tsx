import Avatar from "@/components/Avatar";
import Link from "next/link";
import { Suspense } from "react";
import Brand from "@/components/Brand";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import Sidebar from "@/components/feed/Sidebar";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { unreadNotification } from "@/lib/notifications";
import { can, ROLE_LABEL } from "@/lib/permissions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const unread = await db.notification.count({ where: unreadNotification(user.id) });

  const links: [string, string][] = [["News Feed", "/home"], ["Events", "/events"], ["People", "/people"], ["My profile", `/people/${user.id}`], ["My access", "/access"]];
  if (can(user, "post:approve")) links.push(["Approvals", "/approvals"]);
  if (can(user, "dashboard:admin")) links.push(["Dashboard", "/dashboard"]);
  if (can(user, "user:manage")) links.push(["Users", "/users"]);
  if (can(user, "system:manage")) links.push(["Activity logs", "/logs"], ["Settings", "/settings"]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b-2 border-lime-400 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white shadow-lg shadow-emerald-950/20">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/home" aria-label="Atlantic Connect home"><Brand compact /></Link>
          <div className="flex items-center gap-3">
            <Link href={`/people/${user.id}`} className="hidden items-center gap-2.5 text-right hover:opacity-90 sm:flex">
              <div>
                <p className="text-sm font-medium leading-tight">{user.fullName}</p>
                <p className="text-xs text-emerald-100/80">{user.department ?? user.employeeId}</p>
              </div>
              <Avatar userId={user.id} name={user.fullName} className="h-9 w-9 bg-emerald-700 text-xs ring-2 ring-lime-300/60" />
            </Link>
            <span className="rounded-full bg-lime-400/20 px-2.5 py-1 text-xs font-semibold text-lime-200 ring-1 ring-lime-300/30">
              {ROLE_LABEL[user.role]}
            </span>
            <NotificationBell initialUnread={unread} />
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Small screens: a simple row of links instead of the sidebar. */}
      <nav className="flex gap-2 overflow-x-auto bg-white px-4 py-2 text-sm shadow-sm lg:hidden" aria-label="Main">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-emerald-900 ring-1 ring-emerald-900/10">
            {label}
          </Link>
        ))}
      </nav>

      <div className="mx-auto grid max-w-7xl gap-6 p-4 sm:p-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain rounded-2xl [scrollbar-color:#a9c6b4_transparent] [scrollbar-width:thin]">
            <Suspense fallback={null}>
              <Sidebar userId={user.id} role={user.role} />
            </Suspense>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
