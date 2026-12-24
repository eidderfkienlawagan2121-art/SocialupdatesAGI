"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";
import NotificationBell from "./NotificationBell";

const tab = (active: boolean) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs transition ${active ? "font-semibold text-emerald-800" : "text-slate-600"}`;

// Bottom menu for phones and tablets. Everything else is in the Menu button at the top.
export default function MobileTabs({ userId, initialUnread }: { userId: string; initialUnread: number }) {
  const pathname = usePathname();
  const item = (label: string, href: string, icon: IconName, active: boolean) => (
    <Link href={href} aria-current={active ? "page" : undefined} className={tab(active)}>
      <Icon name={icon} className="h-6 w-6" />
      {label}
    </Link>
  );

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-emerald-900/10 bg-white shadow-[0_-2px_10px_rgb(2_44_34/0.08)] lg:hidden">
      {item("Home", "/home", "home", pathname === "/home")}
      {item("Events", "/events", "calendar", pathname.startsWith("/events"))}
      <NotificationBell initialUnread={initialUnread} variant="tab" tabClass={tab} />
      {item("Profile", `/people/${userId}`, "person", pathname === `/people/${userId}`)}
    </nav>
  );
}
