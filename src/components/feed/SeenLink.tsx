"use client";

import Link from "next/link";
import { useState } from "react";

// A link with a red dot until this account opens it.
export default function SeenLink({ id, href, unread, children }: { id: string; href: string; unread: boolean; children: React.ReactNode }) {
  const [opened, setOpened] = useState(false);
  return (
    <Link
      href={href}
      className="flex items-start gap-2 font-medium text-emerald-950 hover:underline"
      onClick={() => {
        if (!unread || opened) return;
        setOpened(true);
        fetch("/api/seen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }), keepalive: true }).catch(() => {});
      }}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {unread && !opened && <span role="img" aria-label="Not opened yet" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" />}
    </Link>
  );
}
