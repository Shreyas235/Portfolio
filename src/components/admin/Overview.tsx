"use client";

import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from "firebase/firestore";
import { adminDb } from "@/lib/firebaseAdmin";

type Tab = "messages" | "planner" | "stats" | "content" | "projects" | "notes" | "focus" | "jobs";

function useCountUp(target: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(target);
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return n;
}

function Stat({ label, value, suffix = "", onClick }: { label: string; value: number; suffix?: string; onClick: () => void }) {
  const n = useCountUp(value);
  return (
    <button type="button" onClick={onClick} className="glass adm-card rounded-3xl p-6 text-left">
      <p className="display text-5xl font-semibold"><span className="grad">{n}{suffix}</span></p>
      <p className="mt-2 text-muted">{label}</p>
    </button>
  );
}

export default function Overview({ unread, onGo }: { unread: number; onGo: (t: Tab) => void }) {
  const [views, setViews] = useState<number[] | null>(null);
  const [goalPct, setGoalPct] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const snap = await getDocs(query(collection(adminDb(), "views"), orderBy("createdAt", "desc"), limit(2000)));
      const days = Array<number>(14).fill(0);
      const now = Date.now();
      for (const d of snap.docs) {
        const at = (d.data() as { createdAt?: { toDate(): Date } }).createdAt?.toDate?.();
        if (!at) continue;
        const ago = Math.floor((now - at.getTime()) / 86400000);
        if (ago >= 0 && ago < 14) days[13 - ago]++;
      }
      setViews(days);
      const p = await getDoc(doc(adminDb(), "adminData", "planner"));
      const goals = ((p.data() as { goals?: { done: boolean }[] } | undefined)?.goals) ?? [];
      setGoalPct(goals.length ? Math.round((goals.filter((g) => g.done).length / goals.length) * 100) : 0);
    })().catch(() => setViews([]));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const week = views ? views.slice(7).reduce((a, b) => a + b, 0) : 0;
  const max = Math.max(1, ...(views ?? [0]));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="display text-4xl font-semibold sm:text-6xl">{greeting}, <span className="grad">Shreyas</span></h2>
        <p className="mt-3 max-w-xl text-lg text-muted">Here is how your portfolio is doing today.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Stat label="Unread messages" value={unread} onClick={() => onGo("messages")} />
        <Stat label="Page views, last 7 days" value={week} onClick={() => onGo("stats")} />
        <Stat label="2027 goals done" value={goalPct ?? 0} suffix="%" onClick={() => onGo("planner")} />
      </div>

      <div className="glass rounded-3xl p-6">
        <h3 className="font-display text-xl font-semibold">Visits, last 14 days</h3>
        <div className="mt-6 flex h-28 items-end gap-1.5" role="img" aria-label="Page views per day for the last 14 days">
          {(views ?? Array<number>(14).fill(0)).map((n, i) => (
            <span key={i} className="adm-bar flex-1 rounded-t-md bg-gradient-to-t from-violet/40 to-cyan/80" style={{ height: `${Math.max(3, (n / max) * 100)}%` }} title={`${n} views`} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-solid" onClick={() => onGo("focus")}>Today&apos;s focus</button>
        <button type="button" className="btn btn-ghost" onClick={() => onGo("planner")}>Plan 2027</button>
        <button type="button" className="btn btn-ghost" onClick={() => onGo("jobs")}>Job tracker</button>
        <button type="button" className="btn btn-ghost" onClick={() => onGo("content")}>Edit site text</button>
        <button type="button" className="btn btn-ghost" onClick={() => onGo("projects")}>Add screenshots</button>
        <button type="button" className="btn btn-ghost" onClick={() => onGo("notes")}>New note</button>
      </div>
    </div>
  );
}
