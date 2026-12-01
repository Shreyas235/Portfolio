"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";
import { profile } from "@/data/content";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      let seen = document.documentElement.classList.contains("seen");
      try {
        seen = seen || !!sessionStorage.getItem("skr-intro");
      } catch {}
      if (seen || prefersReducedMotion()) {
        if (root.current) root.current.style.display = "none";
        markIntroDone();
        return;
      }
      try {
        sessionStorage.setItem("skr-intro", "1");
      } catch {}

      const tl = gsap.timeline({
        onComplete: () => {
          if (root.current) root.current.style.display = "none";
        },
      });
      tl.from(".pl-word", { yPercent: 110, duration: 0.7, ease: "power4.out", stagger: 0.08 })
        .to(".pl-bar", { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, "-=0.3")
        .to(".pl-word", { yPercent: -110, duration: 0.5, ease: "power3.in", stagger: 0.05 }, "+=0.1")
        .to(root.current, { yPercent: -100, duration: 0.8, ease: "power4.inOut" }, "-=0.2")
        .add(markIntroDone, "-=0.45");
    },
    { scope: root },
  );

  return (
    <div
      id="preloader"
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-start justify-center bg-bg px-6 sm:px-16"
    >
      <div className="display text-[13vw] font-semibold sm:text-[8vw]">
        {[profile.firstName, profile.lastName].map((w) => (
          <span key={w} className="reveal-mask block">
            <span className="pl-word reveal-word">{w}</span>
          </span>
        ))}
      </div>
      <span className="pl-bar mt-8 block h-px w-48 origin-left scale-x-0 bg-violet" />
    </div>
  );
}
