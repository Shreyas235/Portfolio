"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { skills, marquee } from "@/data/content";
import { useSiteContent } from "@/lib/siteContent";
import RevealText from "./RevealText";
import SkillIcon from "./SkillIcon";

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const site = useSiteContent();
  const list = site?.skills?.length ? site.skills : skills;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".skill-group").forEach((g) => {
        gsap.from(g.querySelectorAll(".skill-item"), {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: { trigger: g, start: "top 85%" },
        });
        gsap.from(g.querySelector(".skill-rule"), {
          scaleX: 0,
          duration: 1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: g, start: "top 85%" },
        });
      });
      // marquee rows lean with scroll direction
      gsap.to(".marquee-row", {
        xPercent: (i) => (i ? 6 : -6),
        ease: "none",
        scrollTrigger: { trigger: ".marquee-wrap", start: "top bottom", end: "bottom top", scrub: true },
      });
    },
    { scope: root, dependencies: [JSON.stringify(list)], revertOnUpdate: true },
  );

  return (
    <section id="skills" ref={root} className="relative z-10 py-28 sm:py-36">
      <div className="wrap">
        <RevealText text="What I do" className="display text-5xl font-semibold sm:text-7xl" />
        <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((s) => (
            <div key={s.group} className="skill-group">
              <h3 className="font-display text-lg font-semibold"><span className="grad">{s.group}</span></h3>
              <span className="skill-rule mt-4 block h-px origin-left bg-line/20" />
              <ul className="mt-5 flex flex-wrap gap-2">
                {s.items.map((it) => (
                  <li
                    key={it}
                    className={`skill-item inline-flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3.5 text-[0.95rem] transition-colors hover:border-violet hover:text-violet ${
                      s.group === "Learning now" ? "glass !border-dashed text-muted" : "glass"
                    }`}
                  >
                    <SkillIcon name={it} />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="marquee-wrap mt-28 overflow-hidden" aria-hidden="true">
        {marquee.map((row, i) => (
          <div key={i} className="marquee-row py-2">
            <div className={`marquee-track flex w-max gap-10 whitespace-nowrap ${i ? "reverse" : ""}`}>
              {[...row, ...row, ...row, ...row].map((w, j) => (
                <span
                  key={j}
                  className="display flex items-center gap-10 text-5xl font-semibold sm:text-8xl"
                  style={i ? { WebkitTextStroke: "1.5px rgb(var(--ink) / .5)", color: "transparent" } : undefined}
                >
                  {w}
                  <span className="text-3xl text-violet sm:text-5xl">✦</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
