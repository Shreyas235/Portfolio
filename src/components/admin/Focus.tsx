"use client";

import { useState, type FormEvent } from "react";
import { dayKey, prettyDay } from "./dates";
import { SaveBadge, uid, useAdminDoc } from "./useAdminDoc";

type Item = { id: string; title: string; done: boolean };
type FocusDoc = { days: Record<string, Item[]> };

const field =
  "w-full rounded-xl border border-line/20 bg-transparent px-3 py-2 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

const isComplete = (items?: Item[]) => !!items?.length && items.every((i) => i.done);

function keyAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

export default function Focus() {
  const { data, update, state } = useAdminDoc<FocusDoc>("focus", { days: {} });
  const [text, setText] = useState("");
  const today = dayKey();
  const items = data.days[today] ?? [];
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? done / items.length : 0;

  // A day counts when it has tasks and all are done. Today may still be in progress, so the streak can start from yesterday.
  let streak = 0;
  for (let i = isComplete(data.days[today]) ? 0 : 1; i < 400; i++) {
    if (isComplete(data.days[keyAgo(i)])) streak++;
    else break;
  }

  const setToday = (fn: (i: Item[]) => Item[]) =>
    update((d) => {
      const days = { ...d.days, [today]: fn(d.days[today] ?? []) };
      // Keep about four months of history so the document stays small
      for (const k of Object.keys(days)) if (k < keyAgo(120)) delete days[k];
      return { days };
    });

  function add(e: FormEvent) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setToday((i) => [...i, { id: uid(), title, done: false }]);
    setText("");
  }

  const yesterdayOpen = (data.days[keyAgo(1)] ?? []).filter((i) => !i.done && !items.some((x) => x.title === i.title));
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-[1fr_16rem]">
        <section className="glass rounded-3xl p-6 sm:p-8" aria-label="Today">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="display text-4xl font-semibold sm:text-5xl">Today</h2>
              <p className="mt-1 text-muted">{prettyDay(today)}</p>
            </div>
            <div className="flex items-center gap-5">
              <SaveBadge state={state} />
              <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={`${done} of ${items.length} tasks done today`}>
                <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="9" />
                <circle className="adm-ring" cx="60" cy="60" r={r} fill="none" stroke="rgb(var(--violet))" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 60 60)" />
                <text x="60" y="68" textAnchor="middle" className="fill-current text-[24px] font-semibold">{done}/{items.length}</text>
              </svg>
            </div>
          </div>

          <form onSubmit={add} className="mt-6 flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What will you finish today?" aria-label="Add a task for today" className={field} />
            <button type="submit" className="btn btn-solid !px-5 !py-2">Add</button>
          </form>

          <ul data-lenis-prevent className="adm-scroll adm-fade mt-4 max-h-[22rem] space-y-2 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.id} className="adm-enter flex items-center gap-3 rounded-2xl border border-line/15 px-4 py-3">
                <input type="checkbox" checked={i.done} aria-label={`Done: ${i.title}`} className="h-5 w-5 shrink-0"
                  onChange={() => setToday((all) => all.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))} />
                <span className={`flex-1 ${i.done ? "text-muted line-through" : ""}`}>{i.title}</span>
                <button type="button" aria-label={`Delete ${i.title}`} className="px-2 text-muted hover:text-ink" onClick={() => setToday((all) => all.filter((x) => x.id !== i.id))}>×</button>
              </li>
            ))}
            {!items.length && <li className="text-muted">Nothing planned for today. Add one to three things that matter most.</li>}
          </ul>

          {yesterdayOpen.length > 0 && (
            <button type="button" className="btn btn-ghost mt-5" onClick={() => setToday((all) => [...all, ...yesterdayOpen.map((i) => ({ id: uid(), title: i.title, done: false }))])}>
              Bring over {yesterdayOpen.length} unfinished from yesterday
            </button>
          )}
        </section>

        <section className="glass adm-card flex flex-col justify-between rounded-3xl p-6" aria-label="Streak">
          <div>
            <p className="display text-6xl font-semibold"><span className="grad">{streak}</span></p>
            <p className="mt-1 text-muted">{streak === 1 ? "day" : "days"} in a row</p>
          </div>
          <div className="mt-6">
            <p className="mb-2 text-[0.9rem] text-muted">Last 14 days</p>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 14 }, (_, n) => {
                const k = keyAgo(13 - n);
                const list = data.days[k];
                const full = isComplete(list);
                const some = !!list?.some((i) => i.done);
                return (
                  <span key={k} title={`${prettyDay(k)}${list ? `: ${list.filter((i) => i.done).length}/${list.length}` : ""}`}
                    className={`aspect-square rounded-lg ${full ? "bg-gradient-to-br from-violet to-cyan" : some ? "bg-violet/35" : "bg-line/10"}`} />
                );
              })}
            </div>
          </div>
          <p className="mt-5 text-[0.85rem] text-muted">A day counts when every task on its list is done.</p>
        </section>
      </div>
    </div>
  );
}
