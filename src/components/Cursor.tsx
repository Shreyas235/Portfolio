"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return;
    const d = dot.current!;
    const r = ring.current!;
    gsap.set([d, r], { xPercent: -50, yPercent: -50 });
    let shown = false;
    const dx = gsap.quickTo(d, "x", { duration: 0.1 });
    const dy = gsap.quickTo(d, "y", { duration: 0.1 });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });

    const move = (e: MouseEvent) => {
      if (!shown) { shown = true; gsap.set([d, r], { x: e.clientX, y: e.clientY, opacity: 1 }); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const hit = (e.target as HTMLElement).closest("a, button, [data-cursor]");
      r.classList.toggle("is-active", !!hit);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <>
      <div ref={dot} className="cursor pointer-events-none fixed left-0 top-0 z-[90] h-1.5 w-1.5 rounded-full bg-violet opacity-0" />
      <div
        ref={ring}
        className="cursor pointer-events-none fixed left-0 top-0 z-[90] h-9 w-9 rounded-full border-[1.5px] border-violet/90 opacity-0 transition-[width,height,background-color] duration-300 [&.is-active]:h-16 [&.is-active]:w-16 [&.is-active]:bg-violet/20"
      />
    </>
  );
}
