"use client";

import Avatar from "@/components/Avatar";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REACTIONS, REACTION_META, type ReactionName } from "@/lib/post-meta";

type Reactor = { id: string; fullName: string; reaction: ReactionName };
type Props = {
  postId: string;
  initialCounts: Record<ReactionName, number>;
  initialMine: ReactionName | null;
  canSeeReactors: boolean;
};

export default function Reactions({ postId, initialCounts, initialMine, canSeeReactors }: Props) {
  const [counts, setCounts] = useState(initialCounts);
  const [mine, setMine] = useState(initialMine);
  const [picker, setPicker] = useState(false);
  const [reactors, setReactors] = useState<Reactor[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const longPressed = useRef(false);
  const busy = useRef(false);

  const stopTimer = () => clearTimeout(timer.current);
  useEffect(() => stopTimer, []);

  // Close the picker when tapping outside it or pressing Escape.
  useEffect(() => {
    if (!picker) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setPicker(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPicker(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [picker]);

  async function react(next: ReactionName | null) {
    setPicker(false);
    if (busy.current || next === mine) return;
    busy.current = true;
    const before = { mine, counts };
    const updated = { ...counts };
    if (mine) updated[mine] -= 1;
    if (next) updated[next] += 1;
    setMine(next);
    setCounts(updated);
    setReactors(null);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: next }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setMine(before.mine);
      setCounts(before.counts);
      setError("Could not save your reaction.");
    } finally {
      busy.current = false;
    }
  }

  async function toggleReactors() {
    if (reactors) return setReactors(null);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/reactions`);
      if (!res.ok) throw new Error();
      setReactors((await res.json()).reactors);
    } catch {
      setError("Could not load the reactions.");
    }
  }

  const total = REACTIONS.reduce((n, r) => n + counts[r], 0);
  const summary = `${REACTIONS.filter((r) => counts[r] > 0).map((r) => REACTION_META[r].emoji).join("")} ${total}`;

  return (
    <>
      {total > 0 && (
        <div className="order-first basis-full px-1">
          {canSeeReactors ? (
            <button type="button" onClick={toggleReactors} aria-expanded={!!reactors} aria-label={`See who reacted (${total})`} className="rounded-lg px-1 text-sm text-slate-600 hover:underline">
              {summary}
            </button>
          ) : (
            <span className="px-1 text-sm text-slate-600">{summary}</span>
          )}
          {reactors && (
            <ul className="mt-1 max-h-48 space-y-1 overflow-y-auto rounded-xl bg-slate-50 p-2">
              {reactors.map((p) => (
                <li key={p.id} className="flex items-center gap-2 text-sm">
                  <Avatar userId={p.id} name={p.fullName} className="h-7 w-7 bg-emerald-700 text-xs text-white" />
                  <Link href={`/people/${p.id}`} className="min-w-0 flex-1 truncate hover:underline">{p.fullName}</Link>
                  <span role="img" aria-label={REACTION_META[p.reaction].label}>{REACTION_META[p.reaction].emoji}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div
        ref={box}
        className="relative flex flex-1"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          stopTimer();
          timer.current = setTimeout(() => setPicker(true), 250);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          stopTimer();
          timer.current = setTimeout(() => setPicker(false), 300);
        }}
      >
        {picker && (
          <div className="absolute bottom-full left-0 z-10 pb-1">
            <div className="pop-in flex gap-1 rounded-full bg-white p-1 shadow-lg ring-1 ring-emerald-900/10">
              {REACTIONS.map((r) => (
                <button key={r} type="button" onClick={() => react(r)} aria-label={REACTION_META[r].label} aria-pressed={mine === r} title={REACTION_META[r].label}
                  className={`h-11 w-11 rounded-full text-2xl transition hover:scale-125 ${mine === r ? "bg-emerald-100" : ""}`}>
                  {REACTION_META[r].emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          type="button"
          aria-pressed={!!mine}
          title="Hover or press and hold for more reactions"
          // Phones have no hover, so press and hold opens the choices.
          onPointerDown={(e) => {
            longPressed.current = false;
            if (e.pointerType === "mouse") return;
            stopTimer();
            timer.current = setTimeout(() => {
              longPressed.current = true;
              setPicker(true);
            }, 450);
          }}
          onPointerUp={stopTimer}
          onPointerCancel={stopTimer}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp") return;
            e.preventDefault();
            setPicker(true);
          }}
          onClick={() => {
            if (longPressed.current) {
              longPressed.current = false;
              return;
            }
            stopTimer();
            react(mine ? null : "LIKE");
          }}
          className={`flex min-h-10 flex-1 select-none items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition [-webkit-touch-callout:none] hover:bg-emerald-50 active:scale-95 ${mine ? "bg-emerald-50 text-emerald-700" : "text-slate-600"}`}
        >
          <span aria-hidden="true">{REACTION_META[mine ?? "LIKE"].emoji}</span> {REACTION_META[mine ?? "LIKE"].label}
        </button>
      </div>
      {error && <p role="alert" className="order-last basis-full text-sm text-red-600">{error}</p>}
    </>
  );
}
