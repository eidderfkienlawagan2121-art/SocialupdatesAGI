"use client";

import { useState } from "react";

export default function AvatarUpload({ hasPicture }: { hasPicture: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(init: RequestInit) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/profile/avatar", init);
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      window.location.reload(); // refresh every copy of the picture on the page
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Could not save. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-1.5 font-medium text-white focus-within:ring-2 focus-within:ring-lime-400">
          {busy ? "Saving…" : "Change profile picture"}
          <input
            type="file" accept="image/jpeg,image/png,image/gif,image/webp" disabled={busy} className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const body = new FormData();
              body.set("file", file);
              send({ method: "POST", body });
            }}
          />
        </label>
        {hasPicture && (
          <button type="button" disabled={busy} onClick={() => send({ method: "DELETE" })} className="text-red-600 hover:underline">Remove</button>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-500">JPG, PNG, GIF or WebP, up to 2 MB.</p>
      {error && <p role="alert" className="mt-1 text-red-600">{error}</p>}
    </div>
  );
}
