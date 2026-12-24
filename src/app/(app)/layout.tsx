import Avatar from "@/components/Avatar";
import Link from "next/link";
import { Suspense } from "react";
import Brand from "@/components/Brand";
import LogoutButton from "@/components/LogoutButton";
import PageMotion from "@/components/PageMotion";
import MobileMenu from "@/components/MobileMenu";
import MobileTabs from "@/components/MobileTabs";
import NotificationBell from "@/components/NotificationBell";
import Sidebar from "@/components/feed/Sidebar";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { unreadNotification } from "@/lib/notifications";
import { ROLE_LABEL } from "@/lib/permissions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const unread = await db.notification.count({ where: unreadNotification(user.id) });

  return (
    <div className="min-h-screen">
      <Suspense fallback={null}>
        <PageMotion />
      </Suspense>
      <header className="sticky top-0 z-20 border-b-2 border-lime-400 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white shadow-lg shadow-emerald-950/20">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/home" aria-label="Atlantic Connect home"><Brand compact /></Link>
          <div className="flex items-center gap-3">
            <Link href={`/people/${user.id}`} className="hidden items-center gap-2.5 text-right hover:opacity-90 lg:flex">
              <div>
                <p className="text-sm font-medium leading-tight">{user.fullName}</p>
                <p className="text-xs text-emerald-100/80">{user.department ?? user.employeeId}</p>
              </div>
              <Avatar userId={user.id} name={user.fullName} className="h-9 w-9 bg-emerald-700 text-xs ring-2 ring-lime-300/60" />
            </Link>
            <span className="hidden rounded-full bg-lime-400/20 px-2.5 py-1 text-xs font-semibold text-lime-200 ring-1 ring-lime-300/30 lg:inline">
              {ROLE_LABEL[user.role]}
            </span>
            <NotificationBell initialUnread={unread} />
            <div className="hidden lg:block"><LogoutButton /></div>
            <Suspense fallback={null}>
              <MobileMenu userId={user.id} fullName={user.fullName} detail={user.department ?? user.employeeId} role={user.role} roleLabel={ROLE_LABEL[user.role]} />
            </Suspense>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain rounded-2xl [scrollbar-color:#a9c6b4_transparent] [scrollbar-width:thin]">
            <Suspense fallback={null}>
              <Sidebar userId={user.id} role={user.role} />
            </Suspense>
          </div>
        </aside>
        <main id="page" className="min-w-0">{children}</main>
      </div>

      <MobileTabs userId={user.id} initialUnread={unread} />
    </div>
  );
}
