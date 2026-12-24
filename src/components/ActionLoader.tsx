"use client";

// Shows progress for every action that changes data (post, delete, save, approve, upload, sign in...).
// It watches fetch() in one place, so new buttons get it without extra code.
import { useEffect, useState } from "react";

type State = { phase: "busy" | "done" | "failed"; label: string } | null;

// Likes and "mark as read" stay instant.
const SILENT = /\/like$|\/notifications\/read$|\/seen$/;

function labelFor(url: string, method: string) {
  if (method === "DELETE") return "Deleting";
  if (url.endsWith("/login")) return "Signing in";
  if (url.endsWith("/logout")) return "Signing out";
  if (url.endsWith("/avatar")) return "Uploading picture";
  if (url.endsWith("/review")) return "Sending review";
  if (url === "/api/posts") return "Posting";
  if (url.endsWith("/comments")) return "Adding comment";
  return "Saving";
}

export default function ActionLoader() {
  const [state, setState] = useState<State>(null);

  useEffect(() => {
    const original = window.fetch;
    let pending = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const wrapped: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : "";
      const method = (init?.method ?? "GET").toUpperCase();
      if (!url.startsWith("/api/") || method === "GET" || SILENT.test(url)) return original(input, init);

      const label = labelFor(url, method);
      let ok = false;
      pending++;
      clearTimeout(timer);
      setState({ phase: "busy", label: `${label}…` });
      try {
        const res = await original(input, init);
        ok = res.ok;
        return res;
      } finally {
        if (--pending === 0) {
          setState({ phase: ok ? "done" : "failed", label: ok ? "Done" : "That didn’t work" });
          timer = setTimeout(() => setState(null), 900);
        }
      }
    };

    window.fetch = wrapped;
    return () => {
      window.fetch = original;
      clearTimeout(timer);
    };
  }, []);

  if (!state) return null;
  const busy = state.phase === "busy";
  return (
    // While busy the screen is blocked, which also prevents double clicks.
    <div className={`fade-in fixed inset-0 z-50 flex items-center justify-center ${busy ? "bg-emerald-950/30" : "pointer-events-none"}`}>
      <div role="status" className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 text-sm font-medium text-emerald-950 shadow-lg ring-1 ring-emerald-900/10">
        {busy ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" />
        ) : (
          <span className={state.phase === "done" ? "text-emerald-700" : "text-red-600"}>{state.phase === "done" ? "✓" : "✕"}</span>
        )}
        {state.label}
      </div>
    </div>
  );
}
