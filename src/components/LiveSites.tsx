"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { liveSites } from "@/data/content";
import RevealText from "./RevealText";
import SceneCanvas from "./scenes/SceneCanvas";

export default function LiveSites() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>(".site-row");
      rows.forEach((r, i) => {
        ScrollTrigger.create({
          trigger: r,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
      if (prefersReducedMotion()) return;
      rows.forEach((r) => {
        // clearProps hands opacity back to the active/inactive classes once the entrance finishes
        gsap.from(r, { y: 40, autoAlpha: 0, duration: 0.8, ease: "power3.out", clearProps: "opacity,visibility,transform", scrollTrigger: { trigger: r, start: "top 88%" } });
      });
    },
    { scope: root },
  );

  // Fade the monitor in each time the active site changes
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(".monitor-screen", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" });
  }, { scope: root, dependencies: [active] });

  const site = liveSites[active];

  return (
    <section id="sites" ref={root} className="relative z-10 py-28 sm:py-40">
      <div className="wrap">
        <RevealText text="More live websites" className="display max-w-3xl text-5xl font-semibold sm:text-7xl" />
        <p className="mt-6 max-w-xl text-lg text-muted">Client sites I built and launched, from healthcare to construction.</p>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <ol>
            {liveSites.map((s, i) => (
              <li
                key={s.domain}
                className={`site-row border-t border-line/15 py-8 transition-opacity duration-500 lg:py-10 ${
                  i === active ? "lg:opacity-100" : "lg:opacity-35"
                }`}
                onMouseEnter={() => setActive(i)}
              >
                <p className="text-[0.95rem] text-muted">{s.industry}</p>
                <h3 className="display mt-2 text-2xl font-semibold sm:text-4xl"><span className="grad">{s.name}</span></h3>
                <div className="mt-5 aspect-[16/10] overflow-hidden rounded-2xl lg:hidden">
                  <SceneCanvas scene={s.scene} label={`Animated illustration for ${s.name}`} />
                </div>
                <p className={`mt-4 max-w-lg transition-colors duration-500 ${i === active ? "text-muted lg:text-ink" : "text-muted"}`}>{s.description}</p>
                <a
                  href={`https://${s.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 font-medium text-violet underline-offset-4 hover:underline"
                >
                  {s.domain} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-[15vh]">
              <div className="glass overflow-hidden rounded-3xl p-2 shadow-2xl shadow-violet/20">
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ffc857]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5ce1a6]" />
                  <span className="ml-3 flex-1 truncate rounded-full bg-line/10 px-4 py-1 text-center text-[0.85rem] text-muted">{site.domain}</span>
                </div>
                <div className="monitor-screen aspect-[4/3] overflow-hidden rounded-2xl" data-cursor>
                  <SceneCanvas key={site.scene} scene={site.scene} label={`Animated illustration for ${site.name}`} />
                </div>
              </div>
              <p className="mt-4 text-[0.95rem] text-muted">{site.industry} — {site.name}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
