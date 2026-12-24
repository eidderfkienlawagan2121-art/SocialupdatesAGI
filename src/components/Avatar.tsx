"use client";

// Initials with the profile picture on top. If there is no picture, the image removes itself
// so the browser's broken-image icon never shows.
import { useEffect, useRef, useState } from "react";
import { initials } from "@/lib/post-meta";

export default function Avatar({ userId, name, className }: { userId: string; name: string; className: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    // The request may have failed before React was ready to hear onError.
    const img = ref.current;
    setMissing(!!img && img.complete && img.naturalWidth === 0);
  }, [userId]);

  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${className}`}>
      {initials(name)}
      {!missing && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={`/api/users/${userId}/avatar`} alt="" onError={() => setMissing(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}
