"use client";

import { useState, type FormEvent } from "react";
import { daysFromToday, prettyDay, relativeDay } from "./dates";
import { SaveBadge, uid, useAdminDoc } from "./useAdminDoc";

type Stage = "idea" | "planned" | "shooting" | "editing" | "posted";
type Platform = "Instagram" | "YouTube" | "Other";
type Post = { id: string; title: string; platform: Platform; date: string; stage: Stage; notes: string };

const STAGES: { key: Stage; label: string }[] = [
  { key: "idea", label: "Idea" },
  { key: "planned", label: "Planned" },
  { key: "shooting", label: "Shooting" },
  { key: "editing", label: "Editing" },
  { key: "posted", label: "Posted" },
];
const PLATFORMS: Platform[] = ["Instagram", "YouTube", "Other"];

const field =
  "w-full rounded-xl border border-line/20 bg-transparent px-3 py-2 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

export default function ContentCalendar() {
  const { data, update, state } = useAdminDoc<{ items: Post[] }>("content", { items: [] });
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>("Instagram");
  const [date, setDate] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const p: Post = { id: uid(), title: title.trim(), platform, date, stage: date ? "planned" : "idea", notes: "" };
    update((d) => ({ items: [...d.items, p] }));
    setTitle("");
    setDate("");
  }
  const edit = (id: string, patch: Partial<Post>) => update((d) => ({ items: d.items.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  function remove(p: Post) {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    update((d) => ({ items: d.items.filter((x) => x.id !== p.id) }));
  }

  const upcoming = data.items.filter((p) => p.stage !== "posted" && p.date).sort((a, b) => a.date.localeCompare(b.date));
  const ideas = data.items.filter((p) => p.stage !== "posted" && !p.date);
  const posted = data.items.filter((p) => p.stage === "posted").sort((a, b) => b.date.localeCompare(a.date));

  // Plain functions (not components) so inputs keep focus while you type
  function renderRow(p: Post) {
    const expanded = open === p.id;
    const late = p.date && p.stage !== "posted" && daysFromToday(p.date) < 0;
    return (
      <li key={p.id} className="glass adm-enter rounded-3xl p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-semibold">{p.title}</p>
            <p className="text-[0.9rem] text-muted">
              {p.platform}
              {p.date && <span className={late ? "text-violet" : ""}> · {prettyDay(p.date)} ({relativeDay(p.date).toLowerCase()})</span>}
            </p>
          </div>
          <select value={p.stage} onChange={(e) => edit(p.id, { stage: e.target.value as Stage })} aria-label={`Stage for ${p.title}`} className={`${field} !w-auto`}>
            {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <button type="button" className="btn btn-ghost !px-4 !py-2" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.id)}>{expanded ? "Close" : "Details"}</button>
        </div>
        {expanded && (
          <div className="adm-enter mt-5 grid gap-4 sm:grid-cols-3">
            <label className="text-[0.9rem] text-muted sm:col-span-3">Title
              <input value={p.title} onChange={(e) => edit(p.id, { title: e.target.value })} className={`${field} mt-1`} />
            </label>
            <label className="text-[0.9rem] text-muted">Platform
              <select value={p.platform} onChange={(e) => edit(p.id, { platform: e.target.value as Platform })} className={`${field} mt-1`}>
                {PLATFORMS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label className="text-[0.9rem] text-muted">Post date
              <input type="date" value={p.date} onChange={(e) => edit(p.id, { date: e.target.value })} className={`${field} mt-1`} />
            </label>
            <label className="text-[0.9rem] text-muted sm:col-span-3">Notes (hook, shots, music)
              <textarea value={p.notes} onChange={(e) => edit(p.id, { notes: e.target.value })} rows={4} className={`${field} mt-1 resize-y`} />
            </label>
            <button type="button" className="text-left text-muted hover:text-ink sm:col-span-3" onClick={() => remove(p)}>Delete this post</button>
          </div>
        )}
      </li>
    );
  }

  const section = (name: string, list: Post[], empty: string) => (
    <section key={name} aria-label={name}>
      <h3 className="mb-3 font-display text-2xl font-semibold">{name} <span className="text-base font-normal text-muted">{list.length}</span></h3>
      <ul className="space-y-3">
        {list.map((p) => renderRow(p))}
        {!list.length && <li className="text-muted">{empty}</li>}
      </ul>
    </section>
  );

  return (
    <div className="space-y-8">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display text-4xl font-semibold sm:text-5xl">Content calendar</h2>
          <SaveBadge state={state} />
        </div>
        <form onSubmit={add} className="mt-6 grid gap-2 lg:grid-cols-[1fr_9rem_10rem_auto]">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reel or video idea" aria-label="Title" className={field} />
          <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)} aria-label="Platform" className={field}>
            {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Post date (optional)" className={field} />
          <button type="submit" className="btn btn-solid !px-5 !py-2">Add</button>
        </form>
        <p className="mt-3 text-[0.9rem] text-muted">Leave the date empty to save it as an idea.</p>
      </div>
      {section("Upcoming", upcoming, "Nothing scheduled. Add a post with a date.")}
      {section("Ideas", ideas, "No loose ideas yet.")}
      {section("Posted", posted, "Nothing posted yet.")}
    </div>
  );
}
