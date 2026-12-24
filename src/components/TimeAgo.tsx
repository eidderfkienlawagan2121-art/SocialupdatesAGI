"use client";

import { useEffect, useState } from "react";
import { formatWhen, timeAgo } from "@/lib/post-meta";

// "5 minutes ago" for the last 7 days, then the full date. Hovering always shows the full date.
export default function TimeAgo({ iso }: { iso: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <time dateTime={iso} title={formatWhen(iso)} suppressHydrationWarning>
      {timeAgo(iso, now)}
    </time>
  );
}
