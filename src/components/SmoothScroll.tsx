"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page anchor links ("#work", or "/#work" while on the home page) scroll smoothly through Lenis
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"], a[href^="/#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href")!;
      if (href.startsWith("/#") && window.location.pathname !== "/") return; // let Next navigate home first
      const id = href.replace(/^\//, "");
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: 0 });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // On every page change: go to the #section in the URL if there is one, otherwise the top
  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      const lenis = lenisRef.current;
      const el = window.location.hash ? document.querySelector(window.location.hash) : null;
      if (lenis) lenis.scrollTo((el as HTMLElement) ?? 0, { immediate: true });
      else if (el) (el as HTMLElement).scrollIntoView();
    }, 350);
    return () => clearTimeout(timer);
  }, [pathname]);

  return <>{children}</>;
}
