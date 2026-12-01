"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { experience, education } from "@/data/content";
import RevealText from "./RevealText";

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".timeline").forEach((tl) => {
        gsap.fromTo(tl.querySelector(".timeline-line"), { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: tl, start: "top 70%", end: "bottom 60%", scrub: true },
        });
        gsap.from(tl.querySelectorAll(".timeline-item"), {
          x: -24,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: tl, start: "top 75%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className="relative z-10 py-28 sm:py-40">
      <div className="wrap grid gap-16 lg:grid-cols-[0.8fr_1.2fr]">
        <RevealText text="Experience" className="display text-5xl font-semibold sm:text-7xl lg:sticky lg:top-32 lg:self-start" />
        <div>
          {experience.map((e) => (
            <article key={e.role} className="timeline relative pl-8">
              <span className="absolute left-0 top-2 h-[calc(100%-0.5rem)] w-px bg-line/15" />
              <span className="timeline-line absolute left-0 top-2 h-[calc(100%-0.5rem)] w-px origin-top bg-violet" />
              <span className="absolute -left-[5px] top-1.5 h-[11px] w-[11px] rounded-full border-2 border-violet bg-bg" />
              <p className="text-[0.95rem] text-muted">{e.period}, {e.type}</p>
              <h3 className="display mt-2 text-2xl font-semibold sm:text-3xl"><span className="grad">{e.role}</span></h3>
              <p className="mt-1 text-lg text-violet">{e.company}</p>
              <ul className="mt-6 space-y-3">
                {e.points.map((pt) => (
                  <li key={pt} className="timeline-item text-[1.02rem] text-muted">{pt}</li>
                ))}
              </ul>
            </article>
          ))}

          <h3 className="display mt-20 text-2xl font-semibold sm:text-3xl">Education</h3>
          {education.map((ed) => (
            <div key={ed.degree} className="timeline relative mt-6 pl-8">
              <span className="timeline-line absolute left-0 top-2 h-[calc(100%-0.5rem)] w-px origin-top bg-cyan" />
              <span className="absolute -left-[5px] top-1.5 h-[11px] w-[11px] rounded-full border-2 border-cyan bg-bg" />
              <p className="timeline-item text-[0.95rem] text-muted">{ed.period}</p>
              <p className="timeline-item mt-1 font-display text-xl font-semibold sm:text-2xl"><span className="grad">{ed.degree}</span></p>
              <p className="timeline-item text-muted">{ed.school}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
