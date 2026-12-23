"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { markIntroDone, shouldSkipIntro } from "@/lib/intro";
import { profile, workProcess } from "@/data/content";

/**
 * Intro, told as the "Figma → React" story:
 * the monogram is drawn as a wireframe outline on a design grid, then fills with the brand gradient
 * while a counter runs through the four work steps. Then the screen splits open onto the site.
 * Plays on every full page load (including reloads), but not when you navigate back to the home page
 * from another page inside the site. Skipped for reduced motion.
 */

// Module state survives client-side navigation but resets on a reload
let played = false;

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const steps = workProcess.steps.map((s) => s.title);

  useGSAP(
    () => {
      if (played || shouldSkipIntro() || prefersReducedMotion()) {
        if (root.current) root.current.style.display = "none";
        markIntroDone();
        return;
      }
      played = true;

      const el = root.current!;
      const q = (s: string) => el.querySelector(s) as HTMLElement;
      const counter = q(".pl-count");
      const stepEl = q(".pl-step");
      const progress = { v: 0 };
      let lastStep = -1;

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          el.style.display = "none";
        },
      });

      tl.from(".pl-grid", { autoAlpha: 0, scale: 1.08, duration: 1, ease: "power2.out" })
        .from(".pl-corner", { autoAlpha: 0, scale: 0.6, duration: 0.5, stagger: 0.05 }, 0.1)
        // 1. Wireframe: outline draws on
        .to(".pl-outline", { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 0.15)
        // Counter runs 0 → 100 through the work steps
        .to(
          progress,
          {
            v: 100,
            duration: 1.9,
            ease: "power1.inOut",
            onUpdate: () => {
              const v = Math.round(progress.v);
              counter.textContent = String(v).padStart(3, "0");
              const i = Math.min(steps.length - 1, Math.floor((v / 100) * steps.length));
              if (i !== lastStep) {
                lastStep = i;
                stepEl.textContent = steps[i];
                gsap.fromTo(stepEl, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.35 });
              }
            },
          },
          0.15,
        )
        .to(".pl-bar", { scaleX: 1, duration: 1.9, ease: "power1.inOut" }, 0.15)
        // 2. Solid: gradient fill washes in, outline fades
        .to(".pl-fill", { opacity: 1, duration: 0.6, ease: "power2.out" }, 1.2)
        .to(".pl-outline", { opacity: 0.25, duration: 0.6 }, 1.3)
        .to(".pl-mark", { scale: 1.04, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, 1.75)
        // 3. Exit: content lifts away, panels split
        .to(".pl-content", { autoAlpha: 0, y: -30, duration: 0.45, ease: "power3.in" }, "+=0.15")
        .to(".pl-top", { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.1")
        .to(".pl-bottom", { yPercent: 100, duration: 0.9, ease: "power4.inOut" }, "<")
        .add(markIntroDone, "-=0.55");
    },
    { scope: root },
  );

  return (
    <div id="preloader" ref={root} aria-hidden="true" className="fixed inset-0 z-[100] overflow-hidden">
      {/* Two halves that split apart on exit */}
      <div className="pl-top absolute inset-x-0 top-0 h-1/2 bg-bg" />
      <div className="pl-bottom absolute inset-x-0 bottom-0 h-1/2 bg-bg" />

      <div className="pl-content absolute inset-0 flex flex-col items-center justify-center">
        {/* Figma-style design grid, fading out toward the edges */}
        <div
          className="pl-grid absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgb(var(--line) / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            backgroundPosition: "center",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 20%, transparent 70%)",
          }}
        />

        {/* Monogram inside a selection frame, like a layer selected in Figma */}
        <div className="pl-mark relative w-[min(78vw,520px)] px-6 py-4">
          {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((pos) => (
            <span key={pos} className={`pl-corner absolute ${pos} h-2 w-2 border border-violet bg-bg`} />
          ))}
          <span className="pl-corner absolute inset-0 border border-violet/50" />
          <svg viewBox="0 0 520 180" className="relative block w-full overflow-visible">
            <defs>
              <linearGradient id="pl-grad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="rgb(var(--violet))" />
                <stop offset="1" stopColor="rgb(var(--cyan))" />
              </linearGradient>
            </defs>
            <text
              className="pl-fill"
              x="50%"
              y="50%"
              dominantBaseline="central"
              textAnchor="middle"
              fill="url(#pl-grad)"
              opacity="0"
              style={{ font: '700 150px "Unbounded Variable", system-ui, sans-serif', letterSpacing: "-0.03em" }}
            >
              {profile.initials}
            </text>
            <text
              className="pl-outline"
              x="50%"
              y="50%"
              dominantBaseline="central"
              textAnchor="middle"
              fill="none"
              stroke="rgb(var(--violet))"
              strokeWidth="1.5"
              strokeDasharray="1400"
              strokeDashoffset="1400"
              style={{ font: '700 150px "Unbounded Variable", system-ui, sans-serif', letterSpacing: "-0.03em" }}
            >
              {profile.initials}
            </text>
          </svg>
          <span className="absolute -top-7 left-0 rounded bg-violet px-2 py-0.5 text-[0.7rem] font-medium text-white">
            {profile.name}
          </span>
        </div>

        {/* Counter + current step */}
        <div className="relative mt-14 w-[min(78vw,520px)]">
          <div className="flex items-end justify-between font-display">
            <span className="h-6 overflow-hidden text-sm font-medium uppercase tracking-[0.2em] text-muted">
              <span className="pl-step block">{steps[0]}</span>
            </span>
            <span className="text-3xl font-semibold tabular-nums">
              <span className="pl-count grad">000</span>
            </span>
          </div>
          <span className="mt-4 block h-px w-full bg-line/10">
            <span className="pl-bar block h-full w-full origin-left scale-x-0 bg-gradient-to-r from-violet to-cyan" />
          </span>
        </div>
      </div>
    </div>
  );
}
