"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { RoleName } from "@prisma/client";
import Icon from "@/components/Icon";
import { can } from "@/lib/permissions";
import { CATEGORIES, CATEGORY_DOT, CATEGORY_LABEL, feedHref } from "@/lib/post-meta";

const item = (active: boolean) =>
  `flex items-center gap-2.5 rounded-lg border-l-4 px-3 py-2 text-sm transition ${
    active
      ? "border-lime-600 bg-[#c5dccd] font-semibold text-[#12352a]"
      : "border-transparent text-[#1f4d3c] hover:bg-[#d2e5d8] hover:text-[#12352a]"
  }`;

const heading = "mb-2 px-3 text-sm font-bold text-[#2f6b52]";

export default function Sidebar({ userId, role }: { userId: string; role: RoleName }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const type = sp.get("type") ?? undefined;
  const category = sp.get("category") ?? undefined;
  const onFeed = pathname === "/home";
  const actor = { id: userId, role };
  const showManagement = can(actor, "dashboard:admin") || can(actor, "user:manage") || can(actor, "system:manage");

  return (
    <nav className="space-y-6 rounded-2xl bg-[#e0ebe4] p-3 shadow-sm ring-1 ring-emerald-900/10" aria-label="Sidebar">
      <div className="space-y-1">
        <Link href="/home" className={item(onFeed && !type && !category)}><Icon name="feed" />News Feed</Link>
        <Link href={feedHref({ type: "ANNOUNCEMENT" })} className={item(onFeed && type === "ANNOUNCEMENT" && !category)}><Icon name="megaphone" />Announcements</Link>
        <Link href={feedHref({ type: "UPDATE" })} className={item(onFeed && type === "UPDATE" && !category)}><Icon name="refresh" />Updates</Link>
        <Link href="/events" className={item(pathname.startsWith("/events"))}><Icon name="calendar" />Events</Link>
        <Link href="/people" className={item(pathname === "/people" || (pathname.startsWith("/people/") && pathname !== `/people/${userId}`))}><Icon name="people" />People</Link>
        <Link href={`/people/${userId}`} className={item(pathname === `/people/${userId}`)}><Icon name="person" />My profile</Link>
        <Link href="/access" className={item(pathname === "/access")}><Icon name="key" />My access</Link>
      </div>

      {showManagement && (
        <div>
          <h2 className={heading}>Management</h2>
          <div className="space-y-1">
            {can(actor, "post:approve") && <Link href="/approvals" className={item(pathname === "/approvals")}><Icon name="check" />Approvals</Link>}
            {can(actor, "dashboard:admin") && <Link href="/dashboard" className={item(pathname === "/dashboard")}><Icon name="chart" />Dashboard</Link>}
            {can(actor, "user:manage") && <Link href="/users" className={item(pathname === "/users")}><Icon name="userPlus" />Users</Link>}
            {can(actor, "system:manage") && <Link href="/logs" className={item(pathname === "/logs")}><Icon name="list" />Activity logs</Link>}
            {can(actor, "system:manage") && <Link href="/settings" className={item(pathname === "/settings")}><Icon name="sliders" />Settings</Link>}
          </div>
        </div>
      )}

      <div>
        <h2 className={heading}>Category</h2>
        <div className="space-y-1">
          {CATEGORIES.map((c) => (
            <Link key={c} href={feedHref({ type, category: c })} className={item(onFeed && category === c)}>
              <span aria-hidden="true" className={`mx-1.5 h-2 w-2 shrink-0 rounded-full ${CATEGORY_DOT[c]}`} />
              {CATEGORY_LABEL[c]}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
