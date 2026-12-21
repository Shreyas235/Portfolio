"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { about } from "@/data/content";
import { useSiteContent } from "@/lib/siteContent";
import RevealText from "./RevealText";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const site = useSiteContent();
  const text = site?.about?.text ?? about.text;
  const status = site?.about?.status ?? about.status;

  useGSAP(
    () => {
      const words = root.current!.querySelectorAll(".about-word");
      const nums = root.current!.querySelectorAll<HTMLElement>("[data-count]");
      if (prefersReducedMotion()) return;

      // Words light up as you read down the paragraph
      gsap.fromTo(words, { opacity: 0.18 }, {
        opacity: 1,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: { trigger: ".about-text", start: "top 80%", end: "bottom 45%", scrub: true },
      });

      nums.forEach((el) => {
        const end = Number(el.dataset.count);
        const obj = { v: 0 };
        el.textContent = "0";
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
        });
      });
    },
    { scope: root, dependencies: [text], revertOnUpdate: true },
  );

  return (
    <section id="about" ref={root} className="relative z-10 py-28 sm:py-40">
      <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <RevealText text="About me" className="display text-5xl font-semibold sm:text-7xl" />
          <p className="glass mt-8 inline-flex items-center gap-3 rounded-full px-4 py-2 text-[0.95rem]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan" />
            </span>
            {status}
          </p>
        </div>
        <div>
          <p className="about-text text-xl leading-relaxed sm:text-[1.6rem] sm:leading-[1.55]">
            {text.split(" ").map((w, i) => (
              <span key={i} className="about-word">{w} </span>
            ))}
          </p>
          <dl className="mt-16 grid grid-cols-3 gap-6 border-t border-line/15 pt-8">
            {about.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-[0.95rem] text-muted">{s.label}</dt>
                <dd className="display text-4xl font-semibold sm:text-6xl">
                  <span data-count={s.value}>{s.value}</span>
                  <span className="grad">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
