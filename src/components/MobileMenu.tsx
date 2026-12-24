"use client";

import { useEffect, useRef, useState } from "react";
import type { RoleName } from "@prisma/client";
import Avatar from "./Avatar";
import Icon from "./Icon";
import LogoutButton from "./LogoutButton";
import Sidebar from "./feed/Sidebar";

type Props = { userId: string; fullName: string; detail: string; role: RoleName; roleLabel: string };

// The full menu on phones and tablets: the same links as the sidebar, plus Sign out.
export default function MobileMenu({ userId, fullName, detail, role, roleLabel }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-medium text-white">
        <Icon name="menu" /> Menu
      </button>
      {open && (
        <dialog
          ref={ref}
          aria-label="Menu"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            const t = e.target as Element;
            // Close on the dark area, or after choosing a page.
            if (t === e.currentTarget || t.closest("a")) ref.current?.close();
          }}
          className="slide-in fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-72 max-w-[85vw] overflow-y-auto overscroll-contain bg-white text-slate-900 shadow-2xl backdrop:bg-emerald-950/50"
        >
          <div className="min-h-full space-y-4 p-4">
            <div className="flex items-center gap-3">
              <Avatar userId={userId} name={fullName} className="h-11 w-11 bg-emerald-700 text-sm text-white" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-emerald-950">{fullName}</p>
                <p className="truncate text-xs text-slate-500">{detail} · {roleLabel}</p>
              </div>
              <button type="button" onClick={() => ref.current?.close()} aria-label="Close menu" className="h-11 w-11 shrink-0 rounded-lg text-2xl text-slate-600 hover:bg-slate-100">×</button>
            </div>
            <Sidebar userId={userId} role={role} />
            <LogoutButton className="min-h-11 w-full border-emerald-900/15 text-emerald-900 hover:bg-emerald-50" />
          </div>
        </dialog>
      )}
    </div>
  );
}
