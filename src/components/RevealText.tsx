"use client";

import { useRef, type ElementType } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Heading whose words rise out of a mask when scrolled into view. Accessible: real text in aria-label. */
export default function RevealText({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  immediate = false,
  gradient = [],
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  immediate?: boolean;
  /** Words to show in the violet → cyan gradient, e.g. ["something"] */
  gradient?: string[];
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || immediate) return;
      gsap.from(ref.current!.querySelectorAll(".reveal-word"), {
        yPercent: 110,
        rotate: 4,
        duration: 1,
        ease: "power4.out",
        stagger: 0.06,
        delay,
        scrollTrigger: { trigger: ref.current, start: "top 85%" },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true" className="reveal-mask">
          <span className={`reveal-word${gradient.includes(w) ? " grad" : ""}`}>{w}</span>
          {" "}
        </span>
      ))}
    </Tag>
  );
}
