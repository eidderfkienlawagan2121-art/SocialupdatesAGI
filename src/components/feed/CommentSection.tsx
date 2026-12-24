"use client";

import Avatar from "@/components/Avatar";
import TimeAgo from "@/components/TimeAgo";
import { useEffect, useState } from "react";
import type { CommentDTO } from "@/lib/post-meta";

type Props = {
  postId: string;
  canComment: boolean;
  autoFocus?: boolean;
  onCountChange: (delta: number) => void;
};

export default function CommentSection({ postId, canComment, autoFocus, onCountChange }: Props) {
  const [comments, setComments] = useState<CommentDTO[] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/posts/${postId}/comments`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (!cancelled) setComments(data.comments);
      } catch {
        if (!cancelled) {
          setComments([]);
          setError("Could not load comments.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [postId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fieldMsg = data.fieldErrors ? Object.values(data.fieldErrors).flat().filter(Boolean)[0] : null;
        setError((fieldMsg as string) || data.error || "Could not post the comment.");
        return;
      }
      setComments((c) => [...(c ?? []), data.comment]);
      setText("");
      onCountChange(1);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setConfirmId(null);
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setComments((c) => (c ?? []).filter((x) => x.id !== id));
      onCountChange(-1);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not delete the comment.");
    }
  }

  return (
    <div className="fade-in mt-3 space-y-3 border-t border-slate-100 pt-3">
      {comments === null ? (
        <p className="text-sm text-slate-400">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-400">No comments yet.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-2.5">
              <Avatar userId={c.author.id} name={c.author.fullName} className="h-8 w-8 bg-emerald-100 text-xs text-emerald-800" />
              <div className="min-w-0 flex-1 rounded-xl bg-slate-50 px-3 py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-emerald-950">
                    {c.author.fullName}
                    <span className="ml-1.5 text-xs font-normal text-slate-500">{[c.author.department, c.author.role].filter(Boolean).join(" · ")}</span>
                  </p>
                  {c.canDelete && (
                    <button onClick={() => (confirmId === c.id ? remove(c.id) : setConfirmId(c.id))} onBlur={() => setConfirmId(null)} className="text-xs text-slate-400 hover:text-red-600">
                      {confirmId === c.id ? "Confirm delete?" : "Delete"}
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{c.body}</p>
                <p className="mt-0.5 text-xs text-slate-400"><TimeAgo iso={c.createdAt} /></p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {canComment ? (
        <form onSubmit={submit} className="flex gap-2">
          <input
            autoFocus={autoFocus}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            placeholder="Write a comment…"
            className="min-w-0 flex-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-sm outline-none focus:border-emerald-400"
          />
          <button type="submit" disabled={busy || !text.trim()} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
            {busy ? "…" : "Comment"}
          </button>
        </form>
      ) : (
        <p className="text-xs text-slate-400">Comments are read-only for your role.</p>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
