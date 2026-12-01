"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Soft blurred colour glows behind the whole page, as in the original portfolio
 * (violet #7C6CFF at 30%, cyan #35D6FF at 25%). They drift slowly as you scroll.
 */
export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const blobs = root.current!.querySelectorAll<HTMLElement>(".amb");
      blobs.forEach((b, i) => {
        gsap.to(b, {
          yPercent: i % 2 ? -35 : 30,
          xPercent: i % 2 ? 12 : -10,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.5 },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="amb absolute -left-32 top-24 h-[32rem] w-[32rem] rounded-full bg-violet/30 blur-3xl" />
      <div className="amb absolute -right-24 top-[45%] h-[26rem] w-[26rem] rounded-full bg-cyan/25 blur-3xl" />
      <div className="amb absolute bottom-[-10rem] left-[30%] h-[22rem] w-[22rem] rounded-full bg-violet/20 blur-3xl" />
    </div>
  );
}
