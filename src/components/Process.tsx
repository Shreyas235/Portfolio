"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { workProcess } from "@/data/content";
import RevealText from "./RevealText";

/** "How I work": four steps joined by a line that draws itself as you scroll. */
export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = (s: string) => root.current!.querySelectorAll(s);
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      gsap.from(q(".process-line"), {
        [desktop ? "scaleX" : "scaleY"]: 0,
        ease: "none",
        scrollTrigger: { trigger: q(".process-list")[0], start: "top 75%", end: "bottom 60%", scrub: true },
      });
      gsap.from(q(".process-step"), {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.15,
        scrollTrigger: { trigger: q(".process-list")[0], start: "top 80%" },
      });
    },
    { scope: root },
  );

  return (
    <section id="process" ref={root} className="relative z-10 py-28 sm:py-36">
      <div className="wrap">
        <RevealText text={workProcess.heading} className="display text-5xl font-semibold sm:text-7xl" />
        <p className="mt-6 max-w-xl text-lg text-muted">{workProcess.intro}</p>

        <ol className="process-list relative mt-16 grid gap-12 lg:grid-cols-4 lg:gap-8">
          {/* Connecting line: vertical on mobile, horizontal on desktop */}
          <span
            aria-hidden="true"
            className="process-line absolute bottom-6 left-[1.4rem] top-6 w-px origin-top bg-gradient-to-b from-violet to-cyan lg:bottom-auto lg:left-6 lg:right-6 lg:top-[1.4rem] lg:h-px lg:w-auto lg:origin-left lg:bg-gradient-to-r"
          />
          {workProcess.steps.map((s, i) => (
            <li key={s.title} className="process-step relative flex gap-6 lg:block">
              <span className="glass relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-sm font-semibold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="lg:mt-8">
                <h3 className="font-display text-2xl font-semibold"><span className="grad">{s.title}</span></h3>
                <p className="mt-3 text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
