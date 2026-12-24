"use client";

import { useEffect, useState } from "react";

const TZ = "Asia/Manila";
const toMinute = (ms: number) => Math.floor(ms / 60000) * 60000;

// Live date, time and greeting, based on the server's clock so a wrong device clock does not matter.
export default function LiveGreeting({ serverNow, firstName }: { serverNow: number; firstName: string }) {
  const [now, setNow] = useState(() => toMinute(serverNow));

  useEffect(() => {
    const offset = serverNow - Date.now();
    const tick = () => setNow(toMinute(Date.now() + offset));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [serverNow]);

  const date = new Date(now);
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(date));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const day = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat("en-PH", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(date);

  return (
    <>
      <p className="text-sm text-emerald-200" suppressHydrationWarning>{day} · {time}</p>
      <p className="mt-1 text-2xl font-semibold text-white" suppressHydrationWarning>{greeting}, {firstName}!</p>
    </>
  );
}
