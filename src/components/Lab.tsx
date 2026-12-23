"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { DragList, FlipCards, LiquidBlob, MagneticButtons, ParticleTrail, TypingTerminal } from "./LabMore";

/* ---------- 1. Text scramble ---------- */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?/<>";

function ScrambleWord({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const frame = useRef(0);

  const run = () => {
    if (prefersReducedMotion()) return;
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const duration = 700;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length); // letters lock in left to right
      setShown(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <button
      type="button"
      onMouseEnter={run}
      onFocus={run}
      onClick={run}
      aria-label={text}
      className="display block text-left text-4xl font-semibold transition-colors hover:text-violet focus-visible:text-violet sm:text-5xl"
    >
      <span aria-hidden="true" className="font-mono tracking-tight">{shown}</span>
    </button>
  );
}

function Scramble() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-8">
      {["Design.", "Build.", "Launch."].map((w) => <ScrambleWord key={w} text={w} />)}
    </div>
  );
}

/* ---------- 2. Spotlight grid ---------- */

function Spotlight() {
  const grid = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    grid.current!.querySelectorAll<HTMLElement>(".spot-tile").forEach((t) => {
      const b = t.getBoundingClientRect();
      t.style.setProperty("--x", `${e.clientX - b.left}px`);
      t.style.setProperty("--y", `${e.clientY - b.top}px`);
    });
  };

  return (
    <div ref={grid} onPointerMove={onMove} className="grid h-full grid-cols-3 gap-2 p-4 [--x:-999px] [--y:-999px]">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="spot-tile relative overflow-hidden rounded-2xl p-[1.5px]"
          style={{ background: "radial-gradient(170px circle at var(--x) var(--y), rgb(var(--violet) / 0.85), rgb(var(--line) / 0.12) 75%)" }}
        >
          <div
            className="h-full w-full rounded-[14.5px] bg-bg"
            style={{
              backgroundImage:
                "radial-gradient(220px circle at var(--x) var(--y), rgb(var(--violet) / 0.16), transparent 70%), linear-gradient(rgb(var(--line) / 0.04), rgb(var(--line) / 0.04))",
            }}
          />
        </div>
      ))}
    </div>
  );
}

/* ---------- 3. Elastic string ---------- */

function ElasticString() {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const ctrl = { x: 300, y: 100 };
    let held = false;
    const draw = () => path.current!.setAttribute("d", `M0,100 Q${ctrl.x},${ctrl.y} 600,100`);

    // Convert a screen point to the SVG's 600x200 coordinate space
    const toLocal = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return { x: ((e.clientX - b.left) / b.width) * 600, y: ((e.clientY - b.top) / b.height) * 200 };
    };

    const release = () => {
      if (!held) return;
      held = false;
      const reduce = prefersReducedMotion();
      gsap.to(ctrl, {
        x: 300,
        y: 100,
        duration: reduce ? 0.2 : 1.6,
        ease: reduce ? "power2.out" : "elastic.out(1.2, 0.18)",
        onUpdate: draw,
      });
    };

    const move = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!held && Math.abs(p.y - 100) < 14) held = true; // grab when the pointer crosses the line
      if (!held) return;
      if (Math.abs(p.y - 100) > 80) return release(); // pulled too far: it snaps back
      gsap.killTweensOf(ctrl);
      ctrl.x = p.x;
      ctrl.y = 2 * p.y - 100; // so the curve passes through the pointer
      draw();
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", release);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", release);
      gsap.killTweensOf(ctrl);
    };
  }, []);

  return (
    <div className="flex h-full items-center px-4">
      <svg ref={svg} viewBox="0 0 600 200" className="h-full w-full touch-none" role="img" aria-label="A line you can pluck with your pointer">
        <defs>
          <linearGradient id="lab-string" x1="0" x2="1">
            <stop offset="0" stopColor="rgb(var(--violet))" />
            <stop offset="1" stopColor="rgb(var(--cyan))" />
          </linearGradient>
        </defs>
        <path ref={path} d="M0,100 Q300,100 600,100" fill="none" stroke="url(#lab-string)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/* ---------- 4. 3D tilt card ---------- */

function TiltCard() {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrap.current!;
    const c = card.current!;
    const g = glare.current!;
    const reduce = prefersReducedMotion();
    const max = reduce ? 4 : 14;
    const rx = gsap.quickTo(c, "rotationX", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(c, "rotationY", { duration: 0.5, ease: "power3" });
    gsap.set(w, { perspective: 800 });

    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width; // 0..1
      const py = (e.clientY - b.top) / b.height;
      ry((px - 0.5) * max * 2);
      rx((0.5 - py) * max * 2);
      g.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgb(255 255 255 / 0.35), transparent 55%)`;
      g.style.opacity = "1";
    };
    const leave = () => { rx(0); ry(0); g.style.opacity = "0"; };

    w.addEventListener("pointermove", move);
    w.addEventListener("pointerleave", leave);
    return () => {
      w.removeEventListener("pointermove", move);
      w.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={wrap} className="grid h-full place-items-center p-8">
      <div
        ref={card}
        className="relative aspect-[1.6] w-full max-w-xs overflow-hidden rounded-2xl bg-gradient-to-br from-violet to-cyan p-6 text-white shadow-2xl shadow-violet/30 [transform-style:preserve-3d]"
      >
        <p className="font-display text-xs uppercase tracking-[0.2em] opacity-80">Frontend · UI/UX</p>
        <p className="display mt-8 text-2xl font-semibold">Shreyas Kowndinya R</p>
        <p className="mt-2 text-sm opacity-80">Mysuru, Karnataka</p>
        <div ref={glare} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

type Experiment = { title: string; text: string; tags: string[]; hint: string; demo: ReactNode };

const experiments: Experiment[] = [
  {
    title: "Text scramble",
    text: "Letters shuffle through random glyphs and lock in one by one, left to right. A requestAnimationFrame loop decides how many letters have settled based on elapsed time.",
    tags: ["React", "requestAnimationFrame"],
    hint: "Hover or tap a word",
    demo: <Scramble />,
  },
  {
    title: "Spotlight grid",
    text: "One pointer listener on the grid writes the cursor position into CSS variables on each tile. A radial gradient reads them, so the light spills across tile borders with no per-tile JavaScript animation.",
    tags: ["CSS variables", "Pointer events"],
    hint: "Move across the tiles",
    demo: <Spotlight />,
  },
  {
    title: "Elastic string",
    text: "An SVG quadratic curve whose control point follows the pointer once you cross the line. Let go, or pull too far, and GSAP's elastic ease snaps it back with a wobble.",
    tags: ["SVG", "GSAP"],
    hint: "Swipe through the line",
    demo: <ElasticString />,
  },
  {
    title: "3D tilt card",
    text: "The card rotates toward the pointer using CSS 3D transforms. gsap.quickTo smooths the rotation, and a radial-gradient glare follows the cursor to sell the depth.",
    tags: ["CSS 3D", "GSAP quickTo"],
    hint: "Move over the card",
    demo: <TiltCard />,
  },
  {
    title: "Magnetic buttons",
    text: "Each button measures its distance to the pointer on every move. Inside a 120px radius it leans toward the cursor, and gsap.quickTo keeps the pull smooth and the release springy.",
    tags: ["GSAP quickTo", "Pointer events"],
    hint: "Bring the cursor close",
    demo: <MagneticButtons />,
  },
  {
    title: "Particle trail",
    text: "A canvas spawns soft glowing particles along the pointer's path, filling the gaps on fast swipes. Each one drifts and fades, and the loop pauses when the card is off screen.",
    tags: ["Canvas", "requestAnimationFrame"],
    hint: "Swipe across the card",
    demo: <ParticleTrail />,
  },
  {
    title: "Drag to reorder",
    text: "Rows are positioned with transforms. While you drag one, the others slide into the gaps using a CSS transition. It also works from the keyboard: focus a row and use the arrow keys.",
    tags: ["React state", "Pointer capture", "Keyboard"],
    hint: "Drag a row, or use arrows",
    demo: <DragList />,
  },
  {
    title: "Liquid blob",
    text: "Five circles chase the pointer at different speeds, then an SVG blur and a contrast filter melt them into one stretchy shape. With no pointer it drifts on its own.",
    tags: ["SVG filters", "Lerp"],
    hint: "Move your cursor around",
    demo: <LiquidBlob />,
  },
  {
    title: "Typing terminal",
    text: "A small React component types itself out character by character at a slightly uneven pace, with simple keyword colors and a blinking caret, then pauses and starts again.",
    tags: ["React", "Timers"],
    hint: "Watch it type",
    demo: <TypingTerminal />,
  },
  {
    title: "Flip cards",
    text: "Each card has two faces stacked in 3D space with the back rotated half a turn. Hovering rotates the pair, and a tap or click toggles it so it works on touch screens too.",
    tags: ["CSS 3D", "Accessibility"],
    hint: "Hover or tap a card",
    demo: <FlipCards />,
  },
];

export default function Lab() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".lab-fade", { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.15 });
      gsap.utils.toArray<HTMLElement>(".lab-card").forEach((c) => {
        gsap.from(c, { y: 50, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 88%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={root} className="relative z-10 pt-28 sm:pt-36">
      <div className="wrap">
        <p className="lab-fade text-muted">Lab</p>
        <h1 className="lab-fade display mt-3 text-[13vw] font-semibold sm:text-[8vw] lg:text-[7rem]">
          <span className="grad">Small experiments</span>
        </h1>
        <p className="lab-fade mt-8 max-w-2xl text-xl text-muted">
          Interaction ideas I build to learn a technique or try an effect before using it in real projects. Everything here is live, so go ahead and play.
        </p>

        <div className="mt-20 grid gap-8 lg:grid-cols-2">
          {experiments.map((ex, i) => (
            <article key={ex.title} className="lab-card glass overflow-hidden rounded-3xl">
              <div className="relative aspect-[4/3] border-b border-line/10 sm:aspect-[16/10]" data-cursor>
                {ex.demo}
                <p className="pointer-events-none absolute bottom-3 right-4 text-[0.8rem] text-muted">{ex.hint}</p>
              </div>
              <div className="p-6 sm:p-8">
                <p className="font-display text-sm text-muted">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold"><span className="grad">{ex.title}</span></h2>
                <p className="mt-3 text-muted">{ex.text}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {ex.tags.map((t) => (
                    <li key={t} className="rounded-full border border-line/20 px-3 py-0.5 text-[0.85rem] text-muted">{t}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
