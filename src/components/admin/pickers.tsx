"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { dayKey, prettyDay } from "./dates";

// Custom dropdown and calendar for the admin, replacing the browser's built-in ones.

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open, close]);
  return ref;
}

/** Opens upward when there is no room below the trigger. */
function useFlip(open: boolean, need: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false);
  useEffect(() => {
    if (!open || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setUp(r.bottom + need > window.innerHeight && r.top > need);
  }, [open, need]);
  return [ref, up] as const;
}

const trigger =
  "group flex w-full items-center justify-between gap-2 rounded-xl border border-line/20 bg-line/[0.04] px-3 py-2 text-left text-ink transition-colors hover:border-violet/60 focus:border-violet focus:outline-none";

const Chevron = ({ open }: { open: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 text-violet transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const id = useId();
  const outside = useOutside(open, () => setOpen(false));
  const [flipRef, up] = useFlip(open, options.length * 42 + 20);
  const current = options.find((o) => o.value === value);

  function toggle() {
    setCursor(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen((o) => !o);
  }
  function pick(v: T) {
    onChange(v);
    setOpen(false);
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return toggle();
      setCursor((c) => (c + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      pick(options[cursor].value);
    }
  }

  return (
    <div ref={(n) => { (outside as { current: HTMLDivElement | null }).current = n; (flipRef as { current: HTMLDivElement | null }).current = n; }} className={`relative ${className}`} onKeyDown={onKey}>
      <button type="button" className={trigger} aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="truncate">{current?.label ?? "Select"}</span>
        <Chevron open={open} />
      </button>
      {open && (
        <ul id={id} role="listbox" aria-label={label} className={`adm-pop absolute left-0 z-50 min-w-full ${up ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"} rounded-2xl border border-line/20 bg-bg p-1.5 shadow-2xl shadow-black/40`}>
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li key={o.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => pick(o.value)}
                  onMouseEnter={() => setCursor(i)}
                  className={`flex w-full items-center justify-between gap-6 whitespace-nowrap rounded-xl px-3 py-2 text-left transition-colors ${selected ? "bg-gradient-to-r from-violet/30 to-cyan/20 font-medium text-ink" : i === cursor ? "bg-line/10 text-ink" : "text-muted"}`}
                >
                  {o.label}
                  {selected && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-cyan"><path d="m5 12 5 5 9-10" /></svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function DatePicker({
  value,
  onChange,
  label,
  placeholder = "Pick a date",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
}) {
  const today = dayKey();
  const start = value || today;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => ({ y: +start.slice(0, 4), m: +start.slice(5, 7) - 1 }));
  const outside = useOutside(open, () => setOpen(false));
  const [flipRef, up] = useFlip(open, 380);

  function toggle() {
    const s = value || today;
    setView({ y: +s.slice(0, 4), m: +s.slice(5, 7) - 1 });
    setOpen((o) => !o);
  }
  const shift = (n: number) =>
    setView(({ y, m }) => {
      const t = m + n;
      return { y: y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
    });
  function pick(v: string) {
    onChange(v);
    setOpen(false);
  }

  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const title = first.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const nav = "grid h-8 w-8 place-items-center rounded-full border border-line/20 text-muted transition-colors hover:border-violet hover:text-ink";

  return (
    <div
      ref={(n) => { (outside as { current: HTMLDivElement | null }).current = n; (flipRef as { current: HTMLDivElement | null }).current = n; }}
      className={`relative ${className}`}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button type="button" className={trigger} aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
        <span className={`truncate ${value ? "" : "text-muted/70"}`}>{value ? prettyDay(value) : placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-violet">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      </button>
      {open && (
        <div role="dialog" aria-label={label} className={`adm-pop absolute left-0 z-50 w-[17.5rem] ${up ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"} overflow-hidden rounded-2xl border border-line/20 bg-bg shadow-2xl shadow-black/40`}>
          <div className="h-1 bg-gradient-to-r from-violet to-cyan" />
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <button type="button" className={nav} onClick={() => shift(-1)} aria-label="Previous month">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
              </button>
              <p className="display text-lg font-semibold" aria-live="polite">{title}</p>
              <button type="button" className={nav} onClick={() => shift(1)} aria-label="Next month">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[0.8rem] text-muted">
              {WEEK.map((w, i) => <span key={i} className="py-1">{w}</span>)}
              {cells.map((d, i) => {
                if (!d) return <span key={i} />;
                const k = key(view.y, view.m, d);
                const selected = k === value;
                const isToday = k === today;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => pick(k)}
                    aria-label={prettyDay(k)}
                    aria-pressed={selected}
                    className={`grid aspect-square place-items-center rounded-full text-[0.95rem] transition-colors ${selected ? "bg-gradient-to-br from-violet to-cyan font-semibold text-white" : isToday ? "text-ink ring-1 ring-cyan hover:bg-line/10" : "text-ink hover:bg-line/10"}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line/15 pt-3 text-[0.9rem]">
              <button type="button" className="text-muted hover:text-ink" onClick={() => pick("")}>Clear</button>
              <button type="button" className="font-medium text-cyan hover:underline" onClick={() => pick(today)}>Today</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
