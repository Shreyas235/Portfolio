"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/* ---------- 5. Magnetic buttons ---------- */

export function MagneticButtons() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrap.current!;
    const btns = Array.from(w.querySelectorAll<HTMLElement>("[data-mag]"));
    const reduce = prefersReducedMotion();
    const to = btns.map((b) => ({
      x: gsap.quickTo(b, "x", { duration: 0.45, ease: "power3" }),
      y: gsap.quickTo(b, "y", { duration: 0.45, ease: "power3" }),
    }));
    const rest = () => to.forEach((t) => { t.x(0); t.y(0); });

    const move = (e: PointerEvent) => {
      btns.forEach((b, i) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        if (!reduce && Math.hypot(dx, dy) < 120) {
          to[i].x(dx * 0.4);
          to[i].y(dy * 0.4);
        } else {
          to[i].x(0);
          to[i].y(0);
        }
      });
    };
    w.addEventListener("pointermove", move);
    w.addEventListener("pointerleave", rest);
    return () => {
      w.removeEventListener("pointermove", move);
      w.removeEventListener("pointerleave", rest);
    };
  }, []);

  return (
    <div ref={wrap} className="flex h-full flex-wrap items-center justify-center gap-6 p-8">
      {["Design", "Build", "Launch"].map((t) => (
        <button
          key={t}
          type="button"
          data-mag
          className="rounded-full border border-line/25 bg-violet/10 px-8 py-4 font-display text-lg font-medium transition-colors hover:border-violet hover:bg-violet/25"
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/* ---------- 6. Particle trail ---------- */

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number; hue: 0 | 1 };

export function ParticleTrail() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = prefersReducedMotion();
    const parts: Particle[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let last = { x: -1, y: -1 };

    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(el);

    const spawn = (x: number, y: number) => {
      const n = reduce ? 1 : 3;
      for (let i = 0; i < n; i++) {
        parts.push({ x, y, vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2 - 0.2, life: 1, size: 1.4 + Math.random() * 2.4, hue: Math.random() > 0.5 ? 0 : 1 });
      }
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (last.x >= 0) {
        // Fill the gap on fast moves so the trail stays continuous
        const steps = Math.min(8, Math.ceil(Math.hypot(x - last.x, y - last.y) / 14));
        for (let s = 1; s <= steps; s++) spawn(last.x + ((x - last.x) * s) / steps, last.y + ((y - last.y) * s) / steps);
      }
      last = { x, y };
      loop();
    };
    const leave = () => { last = { x: -1, y: -1 }; };

    const violet = getComputedStyle(document.documentElement).getPropertyValue("--violet").trim();
    const cyan = getComputedStyle(document.documentElement).getPropertyValue("--cyan").trim();

    let running = false;
    function loop() {
      if (running || !visible) return;
      running = true;
      const tick = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.022;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          // A solid core with a short soft edge keeps each dot crisp
          const rad = p.size * 1.9;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          const c = (p.hue ? cyan : violet).replace(/\s+/g, ",");
          g.addColorStop(0, `rgba(${c},${0.95 * p.life})`);
          g.addColorStop(0.55, `rgba(${c},${0.75 * p.life})`);
          g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        if (parts.length && visible) raf = requestAnimationFrame(tick);
        else running = false;
      };
      raf = requestAnimationFrame(tick);
    }

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} className="relative h-full w-full touch-none">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label="A glowing trail that follows your pointer" />
    </div>
  );
}

/* ---------- 7. Drag to reorder ---------- */

const ROW = 52;
const GAP = 10;
const STEP = ROW + GAP;

export function DragList() {
  const [order, setOrder] = useState(["Research", "Design", "Build", "Test", "Launch"]);
  const [drag, setDrag] = useState<{ id: string; y: number } | null>(null);
  const start = useRef({ pointerY: 0, index: 0 });

  const move = (id: string, to: number) =>
    setOrder((o) => {
      const from = o.indexOf(id);
      const next = Math.max(0, Math.min(o.length - 1, to));
      if (from === next) return o;
      const copy = [...o];
      copy.splice(from, 1);
      copy.splice(next, 0, id);
      return copy;
    });

  const down = (e: ReactPointerEvent<HTMLLIElement>, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { pointerY: e.clientY, index: order.indexOf(id) };
    setDrag({ id, y: order.indexOf(id) * STEP });
  };
  const onMove = (e: ReactPointerEvent<HTMLLIElement>, id: string) => {
    if (drag?.id !== id) return;
    const y = Math.max(0, Math.min((order.length - 1) * STEP, start.current.index * STEP + (e.clientY - start.current.pointerY)));
    setDrag({ id, y });
    move(id, Math.round(y / STEP));
  };
  const key = (e: KeyboardEvent<HTMLLIElement>, id: string) => {
    if (e.key === "ArrowUp") { e.preventDefault(); move(id, order.indexOf(id) - 1); }
    if (e.key === "ArrowDown") { e.preventDefault(); move(id, order.indexOf(id) + 1); }
  };

  return (
    <div className="grid h-full place-items-center p-6">
      <ul className="relative w-full max-w-xs" style={{ height: order.length * STEP - GAP }} aria-label="Reorderable list. Drag, or use the arrow keys.">
        {order.map((id) => {
          const dragging = drag?.id === id;
          const y = dragging ? drag!.y : order.indexOf(id) * STEP;
          return (
            <li
              key={id}
              tabIndex={0}
              onPointerDown={(e) => down(e, id)}
              onPointerMove={(e) => onMove(e, id)}
              onPointerUp={() => setDrag(null)}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => key(e, id)}
              className={`absolute left-0 right-0 flex cursor-grab touch-none select-none items-center gap-3 rounded-2xl border px-4 font-medium active:cursor-grabbing ${dragging ? "z-10 border-violet bg-violet/25 shadow-xl shadow-violet/30" : "border-line/20 bg-bg"}`}
              style={{ height: ROW, transform: `translateY(${y}px) scale(${dragging ? 1.03 : 1})`, transition: dragging ? "box-shadow 0.2s" : "transform 0.28s cubic-bezier(0.2,0.7,0.2,1), box-shadow 0.2s" }}
            >
              <span aria-hidden="true" className="text-muted">⋮⋮</span>
              {id}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- 8. Liquid blob ---------- */

export function LiquidBlob() {
  const box = useRef<HTMLDivElement>(null);
  const circles = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    const el = box.current!;
    const reduce = prefersReducedMotion();
    const radii = [34, 26, 20, 15, 11];
    const speeds = [0.16, 0.11, 0.08, 0.055, 0.04];
    let w = 0;
    let h = 0;
    const target = { x: 0, y: 0 };
    const pos = radii.map(() => ({ x: 0, y: 0 }));
    let raf = 0;
    let visible = true;

    const size = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!target.x) { target.x = w / 2; target.y = h / 2; pos.forEach((p) => { p.x = w / 2; p.y = h / 2; }); }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
    };
    el.addEventListener("pointermove", move);

    const tick = (t: number) => {
      if (visible) {
        // With no pointer the blob drifts on its own so the page never looks frozen
        if (!el.matches(":hover") && !reduce) {
          target.x = w / 2 + Math.cos(t / 1400) * w * 0.22;
          target.y = h / 2 + Math.sin(t / 1100) * h * 0.2;
        }
        pos.forEach((p, i) => {
          p.x += (target.x - p.x) * speeds[i];
          p.y += (target.y - p.y) * speeds[i];
          const c = circles.current[i];
          if (c) { c.setAttribute("cx", String(p.x)); c.setAttribute("cy", String(p.y)); }
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, []);

  const radii = [34, 26, 20, 15, 11];
  return (
    <div ref={box} className="relative h-full w-full touch-none overflow-hidden">
      <svg className="absolute inset-0 h-full w-full" role="img" aria-label="A soft blob that follows your pointer">
        <defs>
          <filter id="lab-goo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
          </filter>
        </defs>
        <g filter="url(#lab-goo)">
          {radii.map((r, i) => (
            <circle key={i} ref={(n) => { circles.current[i] = n; }} r={r} cx="50%" cy="50%" style={{ fill: i % 2 ? "rgb(var(--cyan))" : "rgb(var(--violet))" }} />
          ))}
        </g>
      </svg>
    </div>
  );
}

/* ---------- 9. Typing terminal ---------- */

const CODE = `function Hero() {
  const [on, setOn] = useState(false);

  return (
    <button onClick={() => setOn(!on)}>
      {on ? "Hello!" : "Hi"}
    </button>
  );
}`;

const KEYWORDS = /(function|const|return|useState|onClick)/g;

function highlight(text: string) {
  return text.split(KEYWORDS).map((part, i) =>
    i % 2 ? <span key={i} className="text-violet">{part}</span> : part,
  );
}

export function TypingTerminal() {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) { setN(CODE.length); return; }
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      i++;
      setN(i);
      // Pause on a full snippet, then start again
      timer = setTimeout(i >= CODE.length ? () => { i = 0; setN(0); timer = setTimeout(step, 600); } : step, i >= CODE.length ? 2600 : 24 + Math.random() * 40);
    };
    timer = setTimeout(step, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid h-full place-items-center p-5">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line/20 bg-bg shadow-xl shadow-violet/10">
        <div className="flex items-center gap-1.5 border-b border-line/10 px-4 py-2.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
          <span className="ml-3 text-[0.75rem] text-muted">Hero.tsx</span>
        </div>
        <pre role="img" aria-label="A small React button component being typed out" className="min-h-[13.5rem] whitespace-pre overflow-hidden p-4 font-mono text-[0.78rem] leading-relaxed sm:text-[0.85rem]">
          {highlight(CODE.slice(0, n))}
          <span aria-hidden="true" className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-cyan" />
        </pre>
      </div>
    </div>
  );
}

/* ---------- 10. Flip cards ---------- */

const FLIPS = [
  { front: "React", back: "Components, hooks and state for fast interfaces.", c1: "#22d3ee", c2: "#3b82f6" },
  { front: "Figma", back: "Design systems and a clean handoff to code.", c1: "#ff7262", c2: "#a259ff" },
  { front: "Material UI", back: "Themed, consistent and accessible components.", c1: "#38bdf8", c2: "#2563eb" },
  { front: "GSAP", back: "Scroll and motion that feels smooth.", c1: "#a3e635", c2: "#10b981" },
];

export function FlipCards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  return (
    <div className="grid h-full grid-cols-2 gap-3 p-5">
      {FLIPS.map((f) => {
        const on = !!flipped[f.front];
        const gradient = `linear-gradient(135deg, ${f.c1}, ${f.c2})`;
        return (
          <button
            key={f.front}
            type="button"
            aria-pressed={on}
            onClick={() => setFlipped((s) => ({ ...s, [f.front]: !s[f.front] }))}
            className="group h-full w-full text-left [perspective:800px]"
          >
            <span
              className={`relative block h-full w-full rounded-2xl transition-[transform,box-shadow] duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] ${on ? "[transform:rotateY(180deg)]" : ""}`}
              style={{ boxShadow: `0 14px 30px -14px ${f.c2}` }}
            >
              <span
                className="absolute inset-0 grid place-items-center rounded-2xl font-display text-xl font-semibold text-white [backface-visibility:hidden] [text-shadow:0_2px_10px_rgb(0_0_0/0.28)]"
                style={{ backgroundImage: gradient }}
              >
                {f.front}
              </span>
              <span
                className="absolute inset-0 grid place-items-center rounded-2xl p-4 text-center text-[0.95rem] font-medium text-white [backface-visibility:hidden] [transform:rotateY(180deg)] [text-shadow:0_1px_6px_rgb(0_0_0/0.35)]"
                style={{ backgroundImage: `linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0.5)), ${gradient}`, border: `1.5px solid ${f.c1}` }}
              >
                {f.back}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
