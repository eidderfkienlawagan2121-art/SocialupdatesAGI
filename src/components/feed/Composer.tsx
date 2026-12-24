"use client";

import Avatar from "@/components/Avatar";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DepartmentPicker from "./DepartmentPicker";
import {
  ACCEPT_ATTR, CATEGORIES, CATEGORY_LABEL, MAX_FILES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES,
  POST_TYPES, TYPE_LABEL, type CategoryName, type PostTypeName,
} from "@/lib/post-meta";

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

export default function Composer({ authorId, authorName, ownDepartmentId, needsApproval, departments }: { authorId: string; authorName: string; ownDepartmentId: number | null; needsApproval?: boolean; departments: { id: number; name: string }[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<PostTypeName>("POST");
  const [category, setCategory] = useState<CategoryName | "">("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [important, setImportant] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false); // starts as one line; the options appear after a click
  // Employees start on their own department, which publishes without approval.
  const homeDepartment = needsApproval && ownDepartmentId ? [ownDepartmentId] : [];
  const [departmentIds, setDepartmentIds] = useState<number[]>(homeDepartment);
  // Same rule as the server: only a post to just your own department skips approval.
  const willWait = !!needsApproval && !(departmentIds.length === 1 && departmentIds[0] === ownDepartmentId);

  const needsTitle = type !== "POST";

  function reset() {
    setTitle("");
    setBody("");
    setImportant(false);
    setFiles([]);
    setType("POST");
    setCategory("");
    setDepartmentIds(homeDepartment);
    setError(null);
    setOpen(false);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    setError(null);
    const next = [...files];
    for (const f of Array.from(list)) {
      const isVideo = f.type.startsWith("video/");
      const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (!ACCEPT_ATTR.split(",").includes(f.type)) {
        setError(`"${f.name}" is not supported. Use JPG, PNG, GIF, WebP, MP4 or WebM.`);
        continue;
      }
      if (f.size > limit) {
        setError(`"${f.name}" is too large (${mb(f.size)}). ${isVideo ? "Videos" : "Images"} can be up to ${mb(limit)}.`);
        continue;
      }
      if (next.length >= MAX_FILES) {
        setError(`You can attach up to ${MAX_FILES} files.`);
        break;
      }
      next.push(f);
    }
    setFiles(next);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setSent(false);
    try {
      const fd = new FormData();
      fd.set("type", type);
      if (category) fd.set("category", category);
      if (needsTitle) fd.set("title", title);
      fd.set("body", body);
      departmentIds.forEach((id) => fd.append("departmentId", String(id)));
      if (needsTitle && important) fd.set("isImportant", "true");
      files.forEach((f) => fd.append("files", f));
      const res = await fetch("/api/posts", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fieldMsg = data.fieldErrors ? Object.values(data.fieldErrors).flat().filter(Boolean)[0] : null;
        setError((fieldMsg as string) || data.error || "Could not publish. Please try again.");
        return;
      }
      reset();
      setSent(willWait);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-emerald-900/10">
        <div className="flex items-center gap-3">
          <Avatar userId={authorId} name={authorName} className="h-10 w-10 bg-emerald-700 text-sm text-white" />
          <button type="button" onClick={() => { setSent(false); setOpen(true); }} className="min-h-11 min-w-0 flex-1 rounded-full bg-slate-100 px-4 text-left text-sm text-slate-600 transition hover:bg-emerald-50">
            Share something…
          </button>
        </div>
        {sent && <p role="status" className="mt-2 px-1 text-sm text-emerald-700">Sent. It will appear once an admin approves it.</p>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="fade-in rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-900/10">
      <div className="flex gap-3">
        <Avatar userId={authorId} name={authorName} className="h-10 w-10 bg-emerald-700 text-sm text-white" />
        <div className="min-w-0 flex-1 space-y-3">
          {needsTitle && (
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
              placeholder="Title"
              className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm font-medium outline-none focus:border-emerald-400"
            />
          )}
          <textarea
            autoFocus
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={5000}
            rows={3}
            placeholder={type === "ANNOUNCEMENT" ? "Write an announcement…" : type === "UPDATE" ? "Share an update…" : "Share something with the company…"}
            className="w-full resize-y rounded-lg border border-emerald-900/15 px-3 py-2 text-sm outline-none focus:border-emerald-400"
          />

          {files.length > 0 && (
            <ul className="space-y-1">
              {files.map((f, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                  <span className="truncate">
                    {f.type.startsWith("video/") ? "🎬" : "🖼️"} {f.name} · {mb(f.size)}
                  </span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ml-3 text-slate-400 hover:text-red-600">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {!needsApproval && <select value={type} onChange={(e) => setType(e.target.value as PostTypeName)} className="rounded-lg border border-emerald-900/15 bg-white px-2 py-1.5 text-sm">
              {POST_TYPES.map((t) => (
                <option key={t} value={t}>{TYPE_LABEL[t]}</option>
              ))}
            </select>}
            <DepartmentPicker departments={departments} value={departmentIds} onChange={setDepartmentIds} />
            <select value={category} onChange={(e) => setCategory(e.target.value as CategoryName | "")} className="rounded-lg border border-emerald-900/15 bg-white px-2 py-1.5 text-sm">
              <option value="">{needsTitle ? "General (default)" : "No category"}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
              ))}
            </select>
            {needsTitle && (
              <label className="flex items-center gap-1.5 text-sm text-slate-600">
                <input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} />
                Important
              </label>
            )}
            <input ref={fileRef} type="file" multiple accept={ACCEPT_ATTR} onChange={(e) => addFiles(e.target.files)} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()} className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50">
              Photo / Video
            </button>
            <button type="button" onClick={reset} disabled={loading} className="ml-auto rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !body.trim()}
              className="rounded-lg bg-lime-400 px-4 py-1.5 text-sm font-semibold text-emerald-950 transition hover:bg-lime-300 disabled:bg-slate-200 disabled:text-slate-600"
            >
              {willWait ? (loading ? "Sending…" : "Submit for approval") : loading ? "Publishing…" : "Publish"}
            </button>
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </form>
  );
}
