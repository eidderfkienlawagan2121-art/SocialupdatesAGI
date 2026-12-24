"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const page = () => document.getElementById("page");
const MAX_WAIT_MS = 10_000;

// Smooth page changes: the current page stays (slightly dimmed) while the next one loads, then the new one fades in.
// It animates <main id="page"> from the outside, so text typed in a form is not lost when a filter changes.
export default function PageMotion() {
  const pathname = usePathname();
  const key = `${pathname}?${useSearchParams().toString()}`;
  const last = useRef({ key, pathname });
  const [loading, setLoading] = useState(false);

  // Runs before the browser paints the new page, so it never flashes at full strength first.
  useLayoutEffect(() => {
    if (last.current.key === key) return;
    const samePage = last.current.pathname === pathname;
    last.current = { key, pathname };
    setLoading(false);
    // Undo the dimming now. A dimming still in progress would show for one frame after the fade-in.
    const el = page();
    el?.removeAttribute("data-loading");
    el?.getAnimations().forEach((a) => a.cancel());
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el?.animate(
      samePage
        ? [{ opacity: 0.3 }, { opacity: 1 }]
        : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 260, easing: "ease-out" },
    );
  }, [key, pathname]);

  // Any click on a link to another page of the app.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.target || link.origin !== window.location.origin) return;
      if (link.pathname + link.search === window.location.pathname + window.location.search) return;
      setLoading(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const el = page();
    el?.setAttribute("data-loading", "");
    const id = setTimeout(() => setLoading(false), MAX_WAIT_MS); // never leave the page dimmed
    return () => {
      clearTimeout(id);
      el?.removeAttribute("data-loading");
    };
  }, [loading]);

  if (!loading) return null;
  return (
    <div role="status" className="load-bar fixed inset-x-0 top-0 z-40 h-1 overflow-hidden">
      <span className="block h-full w-1/3 bg-lime-300" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
