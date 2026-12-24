"use client";

// Re-reads the page from the server every 30 seconds, so other people's new posts show up by themselves.
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      // Don't disturb someone who is typing or has unsent text.
      const fields = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input[type=text], input:not([type])"));
      const typing = fields.some((f) => f === document.activeElement || f.value.trim() !== "");
      if (!document.hidden && !typing) router.refresh();
    }, 30_000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
