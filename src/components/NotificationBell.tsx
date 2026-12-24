"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import TimeAgo from "@/components/TimeAgo";

type Item = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  postId: string | null;
  eventId: string | null;
  readAt: string | null;
  createdAt: string;
};

type Props = { initialUnread: number; variant?: "header" | "tab"; tabClass?: (active: boolean) => string };

// Shown in the header on computers ("header") and in the bottom menu on phones ("tab").
export default function NotificationBell({ initialUnread, variant = "header", tabClass }: Props) {
  const isTab = variant === "tab";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState(false);

  const refreshCount = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?countOnly=1");
      if (res.ok) setUnread((await res.json()).unread);
    } catch {}
  }, []);

  // Check for new notifications once a minute while the tab is visible.
  useEffect(() => {
    const t = setInterval(() => {
      // Only the bell that is on screen asks the server.
      const onScreen = window.matchMedia("(min-width: 1024px)").matches !== isTab;
      if (document.visibilityState === "visible" && onScreen) refreshCount();
    }, 60_000);
    return () => clearInterval(t);
  }, [refreshCount, isTab]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setError(false);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (!res.ok) throw new Error();
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      setError(true);
    }
  }

  async function markRead(body: { ids?: string[]; all?: boolean }) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {});
  }

  async function openItem(n: Item) {
    setOpen(false);
    if (!n.readAt) {
      setItems((list) => list?.map((x) => (x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x)) ?? null);
      setUnread((u) => Math.max(0, u - 1));
      markRead({ ids: [n.id] });
    }
    router.push(n.postId ? `/posts/${n.postId}` : "/events");
  }

  async function markAll() {
    setItems((list) => list?.map((x) => ({ ...x, readAt: x.readAt ?? new Date().toISOString() })) ?? null);
    setUnread(0);
    await markRead({ all: true });
  }

  return (
    <div className={isTab ? "flex flex-1" : "relative hidden lg:block"}>
      <button onClick={toggle} aria-expanded={open} aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"} className={isTab ? tabClass?.(open) : "relative rounded-lg border border-white/20 px-2.5 py-1.5 text-sm text-white hover:bg-white/10"}>
        <span className="relative block">
          {isTab ? <Icon name="bell" className="h-6 w-6" /> : "🔔"}
        {unread > 0 && (
          <span className="absolute -right-3 -top-2.5 min-w-5 rounded-full bg-red-500 px-1.5 text-center text-xs font-semibold leading-5 text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
        </span>
        {isTab && "Notifications"}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className={`pop-in z-30 rounded-xl ${isTab ? "fixed inset-x-2 bottom-[4.25rem] mx-auto max-w-md" : "absolute right-0 mt-2 w-80"} bg-white text-slate-800 shadow-xl ring-1 ring-emerald-900/10`}>
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <p className="text-sm font-semibold text-emerald-950">Notifications</p>
              {unread > 0 && (
                <button onClick={markAll} className="text-xs font-medium text-emerald-700 hover:underline">
                  Mark all as read
                </button>
              )}
            </div>
            <div className="max-h-[min(24rem,60vh)] overflow-y-auto">
              {error ? (
                <p className="p-4 text-sm text-red-600">Could not load notifications.</p>
              ) : items === null ? (
                <p className="p-4 text-sm text-slate-400">Loading…</p>
              ) : items.length === 0 ? (
                <p className="p-4 text-sm text-slate-400">You are all caught up.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map((n) => (
                    <li key={n.id}>
                      <button onClick={() => openItem(n)} className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${n.readAt ? "" : "bg-lime-400/10"}`}>
                        <p className={`text-sm ${n.readAt ? "text-slate-700" : "font-semibold text-emerald-950"}`}>{n.title}</p>
                        {n.body && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.body}</p>}
                        <p className="mt-1 text-xs text-slate-400"><TimeAgo iso={n.createdAt} /></p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
