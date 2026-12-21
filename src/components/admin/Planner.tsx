"use client";

import { useState, type FormEvent } from "react";
import { SaveBadge, uid, useAdminDoc } from "./useAdminDoc";

type Goal = { id: string; title: string; q: 1 | 2 | 3 | 4; done: boolean };
type Status = "todo" | "doing" | "done";
type Task = { id: string; title: string; status: Status };
type PlannerDoc = { goals: Goal[]; tasks: Task[] };

const YEAR = 2027;
const QUARTERS: { q: 1 | 2 | 3 | 4; label: string; months: string }[] = [
  { q: 1, label: "Q1", months: "Jan – Mar" },
  { q: 2, label: "Q2", months: "Apr – Jun" },
  { q: 3, label: "Q3", months: "Jul – Sep" },
  { q: 4, label: "Q4", months: "Oct – Dec" },
];
const COLUMNS: { key: Status; label: string }[] = [
  { key: "todo", label: "To do" },
  { key: "doing", label: "Doing" },
  { key: "done", label: "Done" },
];
const STARTER_GOALS: Omit<Goal, "id" | "done">[] = [
  { q: 1, title: "Land a frontend developer job" },
  { q: 1, title: "Finish the portfolio and clean up GitHub" },
  { q: 1, title: "Learn JavaScript fundamentals properly" },
  { q: 2, title: "Build two React projects from scratch" },
  { q: 2, title: "Learn Node.js and build a REST API" },
  { q: 3, title: "Ship the Virex ERP procurement module" },
  { q: 3, title: "Learn TypeScript" },
  { q: 4, title: "Launch the YouTube channel" },
  { q: 4, title: "Review 2027 and plan 2028" },
];
const STARTER_TASKS = [
  "Add real screenshots to each portfolio case study",
  "Ask a client for a real testimonial",
  "Apply to 5 frontend jobs every week",
  "Pin the best repos on GitHub",
  "Finish one JavaScript course module a week",
  "Practise one coding problem a day",
];

const field =
  "w-full rounded-xl border border-line/20 bg-transparent px-3 py-2 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

function Ring({ value, total }: { value: number; total: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = total ? value / total : 0;
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" role="img" aria-label={`${value} of ${total} goals done`}>
      <circle cx="34" cy="34" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="6" />
      <circle
        className="adm-ring"
        cx="34" cy="34" r={r} fill="none" stroke="rgb(var(--violet))" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 34 34)"
      />
      <text x="34" y="39" textAnchor="middle" className="fill-current text-[14px] font-semibold">{Math.round(pct * 100)}%</text>
    </svg>
  );
}

function AddLine({ placeholder, onAdd }: { placeholder: string; onAdd: (t: string) => void }) {
  const [v, setV] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const t = v.trim();
    if (!t) return;
    onAdd(t);
    setV("");
  }
  return (
    <form onSubmit={submit} className="mt-3 flex gap-2">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={field} />
      <button type="submit" className="btn btn-ghost !px-4 !py-2">Add</button>
    </form>
  );
}

export default function Planner() {
  const { data, update, state } = useAdminDoc<PlannerDoc>("planner", { goals: [], tasks: [] });
  const done = data.goals.filter((g) => g.done).length;
  const overall = data.goals.length ? (done / data.goals.length) * 100 : 0;

  const setGoals = (fn: (g: Goal[]) => Goal[]) => update((d) => ({ ...d, goals: fn(d.goals) }));
  const setTasks = (fn: (t: Task[]) => Task[]) => update((d) => ({ ...d, tasks: fn(d.tasks) }));
  function addStarter() {
    update((d) => {
      const have = new Set([...d.goals.map((g) => g.title), ...d.tasks.map((x) => x.title)]);
      return {
        goals: [...d.goals, ...STARTER_GOALS.filter((g) => !have.has(g.title)).map((g) => ({ ...g, id: uid(), done: false }))],
        tasks: [...d.tasks, ...STARTER_TASKS.filter((x) => !have.has(x)).map((title) => ({ id: uid(), title, status: "todo" as Status }))],
      };
    });
  }
  const move = (id: string, dir: -1 | 1) =>
    setTasks((ts) =>
      ts.map((t) => {
        if (t.id !== id) return t;
        const i = COLUMNS.findIndex((c) => c.key === t.status) + dir;
        return COLUMNS[i] ? { ...t, status: COLUMNS[i].key } : t;
      }),
    );

  return (
    <div className="space-y-8">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-4xl font-semibold sm:text-6xl"><span className="grad">{YEAR}</span> plan</h2>
            <p className="mt-2 text-muted">{done} of {data.goals.length} goals done</p>
          </div>
          <div className="flex items-center gap-4">
            <SaveBadge state={state} />
            <button type="button" className="btn btn-ghost !px-4 !py-2" onClick={addStarter}>Add starter ideas</button>
          </div>
        </div>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-line/10" role="progressbar" aria-valuenow={Math.round(overall)} aria-valuemin={0} aria-valuemax={100} aria-label="Year progress">
          <div className="adm-bar h-full rounded-full bg-gradient-to-r from-violet to-cyan" style={{ width: `${overall}%` }} />
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        {QUARTERS.map((qt) => {
          const goals = data.goals.filter((g) => g.q === qt.q);
          return (
            <section key={qt.q} className="glass adm-card rounded-3xl p-6" aria-label={`${qt.label} goals`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-semibold">{qt.label}</h3>
                  <p className="text-[0.9rem] text-muted">{qt.months}</p>
                </div>
                <Ring value={goals.filter((g) => g.done).length} total={goals.length} />
              </div>
              <ul data-lenis-prevent className="adm-scroll adm-fade mt-4 max-h-[9.5rem] space-y-2 overflow-y-auto pr-1">
                {goals.map((g) => (
                  <li key={g.id} className="adm-enter flex items-center gap-3">
                    <input
                      type="checkbox" checked={g.done} aria-label={`Done: ${g.title}`} className="h-5 w-5 shrink-0"
                      onChange={() => setGoals((gs) => gs.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))}
                    />
                    <span className={`flex-1 ${g.done ? "text-muted line-through" : ""}`}>{g.title}</span>
                    <button type="button" aria-label={`Delete goal ${g.title}`} className="px-2 text-muted hover:text-ink" onClick={() => setGoals((gs) => gs.filter((x) => x.id !== g.id))}>×</button>
                  </li>
                ))}
                {!goals.length && <li className="text-[0.95rem] text-muted">No goals yet. Add the first one below.</li>}
              </ul>
              <AddLine placeholder={`Add a goal for ${qt.label}`} onAdd={(title) => setGoals((gs) => [...gs, { id: uid(), title, q: qt.q, done: false }])} />
            </section>
          );
        })}
      </div>

      <div>
        <h3 className="font-display text-2xl font-semibold">Tasks</h3>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {COLUMNS.map((col, ci) => {
            const items = data.tasks.filter((t) => t.status === col.key);
            return (
              <section key={col.key} className="glass rounded-3xl p-5" aria-label={col.label}>
                <h4 className="flex items-center justify-between font-medium">
                  {col.label} <span className="rounded-full bg-violet/15 px-2 py-0.5 text-xs text-violet">{items.length}</span>
                </h4>
                <ul data-lenis-prevent className="adm-scroll adm-fade mt-4 max-h-[14rem] space-y-3 overflow-y-auto pr-1">
                  {items.map((t) => (
                    <li key={t.id} className="adm-enter rounded-2xl border border-line/15 p-3">
                      <p className={col.key === "done" ? "text-muted line-through" : ""}>{t.title}</p>
                      <div className="mt-2 flex items-center gap-2 text-[0.85rem]">
                        <button type="button" disabled={ci === 0} onClick={() => move(t.id, -1)} className="rounded-lg border border-line/20 px-2 py-0.5 disabled:opacity-30" aria-label={`Move ${t.title} back`}>←</button>
                        <button type="button" disabled={ci === COLUMNS.length - 1} onClick={() => move(t.id, 1)} className="rounded-lg border border-line/20 px-2 py-0.5 disabled:opacity-30" aria-label={`Move ${t.title} forward`}>→</button>
                        <button type="button" onClick={() => setTasks((ts) => ts.filter((x) => x.id !== t.id))} className="ml-auto text-muted hover:text-ink">Delete</button>
                      </div>
                    </li>
                  ))}
                </ul>
                {col.key === "todo" && <AddLine placeholder="Add a task" onAdd={(title) => setTasks((ts) => [...ts, { id: uid(), title, status: "todo" }])} />}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
