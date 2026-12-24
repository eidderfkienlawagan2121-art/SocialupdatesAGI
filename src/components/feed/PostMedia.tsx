"use client";

import { useEffect, useRef, useState } from "react";
import type { PostDTO } from "@/lib/post-meta";

const src = (id: string) => `/api/media/${id}`;

// Photos and videos of a post. Clicking a photo opens the whole picture on top of the page.
export default function PostMedia({ media, authorName }: { media: PostDTO["media"]; authorName: string }) {
  const images = media.filter((m) => m.kind === "IMAGE");
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    // showModal() keeps the keyboard inside the viewer and closes it on Escape.
    dialogRef.current?.showModal();
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
    };
  }, [open]);

  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + images.length) % images.length));
  const close = () => dialogRef.current?.close();
  const control = "absolute flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-2xl text-white ring-1 ring-white/30 hover:bg-black/80";

  return (
    <>
      <div className={`mt-3 grid gap-2 ${media.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {media.map((m) =>
          m.kind === "IMAGE" ? (
            <button key={m.id} type="button" onClick={() => setIndex(images.indexOf(m))} aria-label={`Open photo ${images.indexOf(m) + 1} of ${images.length}`} className="block w-full cursor-zoom-in overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(m.id)} alt="" loading="lazy" className="max-h-96 w-full bg-slate-100 object-cover" />
            </button>
          ) : (
            <video key={m.id} src={src(m.id)} controls preload="metadata" className="max-h-96 w-full rounded-xl bg-black" />
          ),
        )}
      </div>

      {index !== null && (
        <dialog
          ref={dialogRef}
          aria-label="Photo"
          onClose={() => setIndex(null)}
          onKeyDown={(e) => {
            if (images.length < 2) return;
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
          className="fade-in fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-black/90"
        >
          {/* Clicking the dark area around the photo closes it. */}
          <div className="flex h-full w-full items-center justify-center p-3 sm:p-8" onClick={(e) => e.target === e.currentTarget && close()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(images[index]!.id)} alt={`Photo posted by ${authorName}`} className="max-h-full max-w-full object-contain" />
          </div>
          <button type="button" onClick={close} aria-label="Close" className={`${control} right-3 top-3`}>×</button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${control} left-3 top-1/2 -translate-y-1/2`}>‹</button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${control} right-3 top-1/2 -translate-y-1/2`}>›</button>
              <p aria-live="polite" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">{index + 1} / {images.length}</p>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
