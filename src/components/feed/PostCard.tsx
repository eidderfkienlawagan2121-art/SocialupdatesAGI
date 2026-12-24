"use client";

import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import TimeAgo from "@/components/TimeAgo";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CommentSection from "./CommentSection";
import PostMedia from "./PostMedia";
import Reactions from "./Reactions";
import {
  CATEGORIES, CATEGORY_LABEL, CATEGORY_STYLE, TYPE_LABEL, type CategoryName, type PostDTO,
} from "@/lib/post-meta";

export default function PostCard({ post: initial, defaultShowComments = false }: { post: PostDTO; defaultShowComments?: boolean }) {
  const router = useRouter();
  const [post, setPost] = useState(initial);
  const [gone, setGone] = useState(false);
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title ?? "");
  const [body, setBody] = useState(post.body);
  const [category, setCategory] = useState<CategoryName | "">(post.category ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showComments, setShowComments] = useState(defaultShowComments);
  const [commentCount, setCommentCount] = useState(initial.commentCount);

  const [confirming, setConfirming] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the ••• menu when clicking outside it or pressing Escape.
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (gone) return null;

  async function togglePin() {
    setMenu(false);
    const res = await fetch(`/api/posts/${post.id}/pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !post.pinnedAt }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setPost(data.post);
      router.refresh();
    } else {
      setError(data.error || "Could not update the pin.");
    }
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, category: category || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fieldMsg = data.fieldErrors ? Object.values(data.fieldErrors).flat().filter(Boolean)[0] : null;
        setError((fieldMsg as string) || data.error || "Could not save.");
        return;
      }
      setPost(data.post);
      setEditing(false);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setConfirming(false);
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      setGone(true);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not delete the post.");
    }
  }

  // Announcements stand out from normal posts; Emergency and Important ones are red.
  const official = post.type !== "POST";
  const emergency = official && post.category === "EMERGENCY";
  const urgent = emergency || (official && post.isImportant);
  const highlight = post.type === "ANNOUNCEMENT" || urgent;
  const bannerText = `${emergency ? "Emergency " : urgent ? "Important " : ""}${TYPE_LABEL[post.type]}`;

  return (
    <article className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ${highlight ? `border-l-[6px] ${urgent ? "border-red-600 ring-red-200" : "border-emerald-600 ring-emerald-900/10"}` : "ring-emerald-900/10"}`}>
      {highlight && (
        <p className={`-mx-4 -mt-4 mb-4 flex items-center gap-2 rounded-tl-[10px] rounded-tr-2xl px-4 py-2 text-sm font-bold ${urgent ? "bg-red-600 text-white" : "bg-emerald-100 text-emerald-900"}`}>
          <Icon name={urgent ? "alert" : "megaphone"} />
          <span className="first-letter:uppercase">{bannerText.toLowerCase()}</span>
        </p>
      )}
      <header className="flex items-start gap-3">
        <Avatar userId={post.author.id} name={post.author.fullName} className="h-10 w-10 bg-emerald-700 text-sm text-white" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-emerald-950">{post.author.fullName}</p>
          <p className="truncate text-xs text-slate-500">
            {[post.author.department, post.author.role].filter(Boolean).join(" · ") || "Atlantic Grains"}
          </p>
          <p className="text-xs text-slate-400"><TimeAgo iso={post.publishedAt} /></p>
        </div>
        {(post.canEdit || post.canDelete || post.canPin) && (
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu(!menu)} aria-label="Post options" className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">
              •••
            </button>
            {menu && (
              <div className="pop-in absolute right-0 z-10 mt-1 w-36 rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-emerald-900/10">
                {post.canPin && (
                  <button onClick={togglePin} className="block w-full px-3 py-1.5 text-left hover:bg-slate-50">
                    {post.pinnedAt ? "Unpin" : "Pin to top"}
                  </button>
                )}
                {post.canEdit && (
                  <button onClick={() => { setEditing(true); setMenu(false); }} className="block w-full px-3 py-1.5 text-left hover:bg-slate-50">
                    Edit
                  </button>
                )}
                {post.canDelete && (
                  <button onClick={() => { setConfirming(true); setMenu(false); }} className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50">
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {post.audience.length > 0 && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">Only {post.audience.join(", ")}</span>}
        {post.status === "PENDING" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Pending approval</span>}
        {post.status === "REJECTED" && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Not approved{post.rejectReason ? `: ${post.rejectReason}` : ""}</span>}
        {post.pinnedAt && <span className="rounded-full bg-lime-400/20 px-2 py-0.5 text-xs font-semibold text-lime-700">📌 Pinned</span>}
        {official && !highlight && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{TYPE_LABEL[post.type]}</span>}
        {post.category && !emergency && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CATEGORY_STYLE[post.category]}`}>{CATEGORY_LABEL[post.category]}</span>}
        {emergency && post.isImportant && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Important</span>}
      </div>

      {editing ? (
        <div className="mt-3 space-y-2">
          {post.type !== "POST" && (
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm font-medium" />
          )}
          <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} rows={4} className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm" />
          <select value={category} onChange={(e) => setCategory(e.target.value as CategoryName | "")} className="rounded-lg border border-emerald-900/15 bg-white px-2 py-1.5 text-sm">
            <option value="">No category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
            ))}
          </select>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={busy || !body.trim()} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
              {busy ? "Saving…" : "Save"}
            </button>
            <button onClick={() => { setEditing(false); setTitle(post.title ?? ""); setBody(post.body); setCategory(post.category ?? ""); setError(null); }} className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-sm">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2">
          {post.title && <h3 className={`break-words ${highlight ? `text-xl font-bold leading-snug ${urgent ? "text-red-800" : "text-emerald-950"}` : "text-base font-semibold text-emerald-950"}`}>{post.title}</h3>}
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{post.body}</p>
        </div>
      )}

      {post.media.length > 0 && <PostMedia media={post.media} authorName={post.author.fullName} />}

      {confirming && (
        <div role="alertdialog" aria-label="Delete post" className="fade-in mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          <span className="mr-auto">Delete this post? This cannot be undone.</span>
          <button onClick={() => setConfirming(false)} className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-red-200">Cancel</button>
          <button onClick={remove} className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white">Delete</button>
        </div>
      )}
      {error && !editing && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}

      <footer hidden={post.status !== "APPROVED"} className={`mt-3 flex-wrap gap-1 border-t border-slate-100 pt-2 ${post.status === "APPROVED" ? "flex" : "hidden"}`}>
        <Reactions postId={post.id} initialCounts={post.reactionCounts} initialMine={post.myReaction} canSeeReactors={post.canSeeReactors} />
        <button onClick={() => setShowComments(!showComments)} aria-expanded={showComments} className="flex whitespace-nowrap min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition hover:bg-emerald-50 active:scale-95 text-slate-600">
          <span aria-hidden="true">💬</span> {commentCount} {commentCount === 1 ? "comment" : "comments"}
        </button>
        {!defaultShowComments && (
          <Link href={`/posts/${post.id}`} className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition hover:bg-emerald-50 active:scale-95 text-emerald-700">
            View post
          </Link>
        )}
      </footer>
      {showComments && post.status === "APPROVED" && (
        <CommentSection autoFocus={!defaultShowComments} postId={post.id} canComment={post.canComment} onCountChange={(d) => setCommentCount((c) => Math.max(0, c + d))} />
      )}
    </article>
  );
}
