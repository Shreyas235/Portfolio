"use client";

import { useState } from "react";
import { SaveBadge, uid, useAdminDoc } from "./useAdminDoc";

type Note = { id: string; title: string; body: string; link: string; at: number };

const field =
  "mt-2 w-full rounded-2xl border border-line/20 bg-transparent px-4 py-3 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

export default function Notes() {
  const { data, update, state } = useAdminDoc<{ items: Note[] }>("notes", { items: [] });
  const [selected, setSelected] = useState<string | null>(null);
  const items = [...data.items].sort((a, b) => b.at - a.at);
  const current = items.find((n) => n.id === selected) ?? null;

  function add() {
    const n: Note = { id: uid(), title: "Untitled", body: "", link: "", at: Date.now() };
    update((d) => ({ items: [n, ...d.items] }));
    setSelected(n.id);
  }
  const edit = (id: string, patch: Partial<Note>) =>
    update((d) => ({ items: d.items.map((n) => (n.id === id ? { ...n, ...patch, at: Date.now() } : n)) }));
  function remove(n: Note) {
    if (!window.confirm(`Delete "${n.title}"? This cannot be undone.`)) return;
    update((d) => ({ items: d.items.filter((x) => x.id !== n.id) }));
    setSelected(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <div className="glass rounded-3xl p-4">
        <div className="flex items-center justify-between gap-3 px-2 pb-3">
          <h2 className="font-display text-xl font-semibold">My works</h2>
          <button type="button" className="btn btn-solid !px-4 !py-2" onClick={add}>New note</button>
        </div>
        <ul className="space-y-1">
          {items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => setSelected(n.id)}
                aria-current={n.id === current?.id ? "true" : undefined}
                className={`w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-violet/10 ${n.id === current?.id ? "bg-violet/15" : ""}`}
              >
                <span className="block truncate font-medium">{n.title || "Untitled"}</span>
                <span className="block truncate text-[0.85rem] text-muted">{new Date(n.at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
              </button>
            </li>
          ))}
          {!items.length && <li className="px-2 text-muted">Nothing saved yet. Click New note to start.</li>}
        </ul>
      </div>

      <div className="glass rounded-3xl p-6 sm:p-8">
        {current ? (
          <div key={current.id} className="adm-enter">
            <div className="flex items-center justify-between gap-3">
              <SaveBadge state={state} />
              <button type="button" className="btn btn-ghost !px-4 !py-2" onClick={() => remove(current)}>Delete</button>
            </div>
            <label className="mt-4 block text-[0.95rem] text-muted">
              Title
              <input value={current.title} onChange={(e) => edit(current.id, { title: e.target.value })} className={field} />
            </label>
            <label className="mt-4 block text-[0.95rem] text-muted">
              Link (optional)
              <input value={current.link} onChange={(e) => edit(current.id, { link: e.target.value })} placeholder="https://" className={field} />
            </label>
            {current.link && (
              <a href={current.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-violet underline">Open link</a>
            )}
            <label className="mt-4 block text-[0.95rem] text-muted">
              Notes
              <textarea value={current.body} onChange={(e) => edit(current.id, { body: e.target.value })} rows={14} className={`${field} resize-y`} />
            </label>
          </div>
        ) : (
          <p className="text-muted">Pick a note on the left, or create a new one. Notes save on their own and only you can see them.</p>
        )}
      </div>
    </div>
  );
}
