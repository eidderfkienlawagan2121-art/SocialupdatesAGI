"use client";

import { useEffect, useRef, useState } from "react";

type Props = { departments: { id: number; name: string }[]; value: number[]; onChange: (ids: number[]) => void };

// Choose who can see a post: everyone (nothing ticked) or one or more departments.
export default function DepartmentPicker({ departments, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const names = departments.filter((d) => value.includes(d.id)).map((d) => d.name);
  const label = names.length === 0 ? "All" : names.length <= 2 ? names.join(", ") : `${names.length} departments`;
  const row = "flex min-h-10 cursor-pointer items-center gap-2.5 px-3 py-1.5 text-sm hover:bg-emerald-50";

  return (
    <div className="relative" ref={boxRef}>
      <button ref={buttonRef} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg border border-emerald-900/15 bg-white px-2 py-1.5 text-left text-sm">
        Visible to: {label} <span aria-hidden="true" className="text-xs text-slate-500">▾</span>
      </button>
      {open && (
        <div role="group" aria-label="Who can see this" className="pop-in absolute left-0 z-10 mt-1 max-h-72 w-60 overflow-y-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-emerald-900/10">
          <label className={`${row} border-b border-slate-100 font-medium`}>
            <input type="checkbox" checked={value.length === 0} onChange={() => onChange([])} className="h-4 w-4 accent-emerald-700" />
            All
          </label>
          {departments.map((d) => (
            <label key={d.id} className={row}>
              <input
                type="checkbox"
                checked={value.includes(d.id)}
                onChange={(e) => onChange(e.target.checked ? [...value, d.id] : value.filter((id) => id !== d.id))}
                className="h-4 w-4 accent-emerald-700"
              />
              {d.name}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
