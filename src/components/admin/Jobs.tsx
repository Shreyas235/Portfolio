"use client";

import { useState, type FormEvent } from "react";
import { dayKey, daysFromToday, prettyDay, relativeDay } from "./dates";
import { SaveBadge, uid, useAdminDoc } from "./useAdminDoc";

type Status = "wishlist" | "applied" | "interview" | "offer" | "rejected";
type Job = { id: string; company: string; role: string; link: string; status: Status; appliedOn: string; followUp: string; notes: string };

const STATUSES: { key: Status; label: string; dot: string }[] = [
  { key: "wishlist", label: "Wishlist", dot: "bg-line/40" },
  { key: "applied", label: "Applied", dot: "bg-violet" },
  { key: "interview", label: "Interview", dot: "bg-cyan" },
  { key: "offer", label: "Offer", dot: "bg-green-500" },
  { key: "rejected", label: "Rejected", dot: "bg-red-500/70" },
];

const field =
  "w-full rounded-xl border border-line/20 bg-transparent px-3 py-2 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

export default function Jobs() {
  const { data, update, state } = useAdminDoc<{ items: Job[] }>("jobs", { items: [] });
  const [filter, setFilter] = useState<Status | "all">("all");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const counts = Object.fromEntries(STATUSES.map((s) => [s.key, data.items.filter((j) => j.status === s.key).length])) as Record<Status, number>;
  const list = data.items
    .filter((j) => filter === "all" || j.status === filter)
    .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
  const dueSoon = data.items.filter((j) => j.followUp && (j.status === "applied" || j.status === "interview") && daysFromToday(j.followUp) <= 0).length;

  function add(e: FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const job: Job = { id: uid(), company: company.trim(), role: role.trim(), link: "", status: "applied", appliedOn: dayKey(), followUp: "", notes: "" };
    update((d) => ({ items: [job, ...d.items] }));
    setCompany("");
    setRole("");
    setOpen(job.id);
  }
  const edit = (id: string, patch: Partial<Job>) => update((d) => ({ items: d.items.map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
  function remove(j: Job) {
    if (!window.confirm(`Delete ${j.role} at ${j.company}?`)) return;
    update((d) => ({ items: d.items.filter((x) => x.id !== j.id) }));
  }

  return (
    <div className="space-y-6">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display text-4xl font-semibold sm:text-5xl">Job tracker</h2>
          <SaveBadge state={state} />
        </div>
        {dueSoon > 0 && <p className="adm-pulse mt-3 inline-block rounded-full bg-violet/15 px-4 py-1 text-violet">{dueSoon} follow-up{dueSoon > 1 ? "s" : ""} due</p>}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {[{ key: "all" as const, label: "All", dot: "bg-ink/50" }, ...STATUSES].map((s) => (
            <button key={s.key} type="button" role="tab" aria-selected={filter === s.key} onClick={() => setFilter(s.key)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-[0.95rem] transition-colors ${filter === s.key ? "border-violet bg-violet/15" : "border-line/20 text-muted hover:text-ink"}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
              {s.label} <span className="text-muted">{s.key === "all" ? data.items.length : counts[s.key]}</span>
            </button>
          ))}
        </div>
        <form onSubmit={add} className="mt-6 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" aria-label="Company" className={field} />
          <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role, like Frontend Developer" aria-label="Role" className={field} />
          <button type="submit" className="btn btn-solid !px-5 !py-2">Add application</button>
        </form>
      </div>

      <ul className="space-y-3">
        {list.map((j) => {
          const st = STATUSES.find((s) => s.key === j.status)!;
          const overdue = j.followUp && (j.status === "applied" || j.status === "interview") && daysFromToday(j.followUp) <= 0;
          const expanded = open === j.id;
          return (
            <li key={j.id} className="glass adm-enter rounded-3xl p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`h-3 w-3 shrink-0 rounded-full ${st.dot}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-semibold">{j.role} <span className="font-normal text-muted">at {j.company}</span></p>
                  <p className="text-[0.9rem] text-muted">
                    Applied {prettyDay(j.appliedOn)}
                    {j.followUp && <span className={overdue ? "text-violet" : ""}> · Follow up {relativeDay(j.followUp).toLowerCase()}</span>}
                  </p>
                </div>
                <select value={j.status} onChange={(e) => edit(j.id, { status: e.target.value as Status })} aria-label={`Status for ${j.company}`} className={`${field} !w-auto`}>
                  {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
                <button type="button" className="btn btn-ghost !px-4 !py-2" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : j.id)}>{expanded ? "Close" : "Details"}</button>
              </div>
              {expanded && (
                <div className="adm-enter mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="text-[0.9rem] text-muted">Applied on
                    <input type="date" value={j.appliedOn} onChange={(e) => edit(j.id, { appliedOn: e.target.value || dayKey() })} className={`${field} mt-1`} />
                  </label>
                  <label className="text-[0.9rem] text-muted">Follow up on
                    <input type="date" value={j.followUp} onChange={(e) => edit(j.id, { followUp: e.target.value })} className={`${field} mt-1`} />
                  </label>
                  <label className="text-[0.9rem] text-muted sm:col-span-2">Job link
                    <input value={j.link} onChange={(e) => edit(j.id, { link: e.target.value })} placeholder="https://" className={`${field} mt-1`} />
                  </label>
                  {j.link && <a href={j.link} target="_blank" rel="noreferrer" className="text-violet underline sm:col-span-2">Open the job post</a>}
                  <label className="text-[0.9rem] text-muted sm:col-span-2">Notes
                    <textarea value={j.notes} onChange={(e) => edit(j.id, { notes: e.target.value })} rows={4} className={`${field} mt-1 resize-y`} />
                  </label>
                  <button type="button" className="text-left text-muted hover:text-ink sm:col-span-2" onClick={() => remove(j)}>Delete this application</button>
                </div>
              )}
            </li>
          );
        })}
        {!list.length && <li className="text-muted">{data.items.length ? "No applications with this status." : "No applications yet. Add the first one above."}</li>}
      </ul>
    </div>
  );
}
