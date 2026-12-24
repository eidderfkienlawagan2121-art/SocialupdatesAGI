"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { id: string; author: string; audience: string[]; body: string; updatedAt: string; media: { id: string; kind: "IMAGE" | "VIDEO" }[] };

export default function ReviewCard({ id, author, audience, body, updatedAt, media }: Props) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function review(approve: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approve, reason, updatedAt }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save the review.");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-900/10">
      <div>
        <p className="text-sm font-semibold text-emerald-950">{author}</p>
        <p className="text-xs text-slate-500">Visible to: {audience.length > 0 ? audience.join(", ") : "All"}</p>
      </div>
      <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{body}</p>
      {media.map((m) =>
        m.kind === "IMAGE" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={m.id} src={`/api/media/${m.id}`} alt="" className="max-h-96 w-full rounded-xl object-contain" />
        ) : (
          <video key={m.id} src={`/api/media/${m.id}`} controls className="max-h-96 w-full rounded-xl bg-black" />
        ),
      )}
      <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="Reason if rejecting (optional)" className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm" />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button disabled={busy} onClick={() => review(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 ring-1 ring-red-200 disabled:opacity-50">Reject</button>
        <button disabled={busy} onClick={() => review(true)} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Approve</button>
      </div>
    </article>
  );
}
