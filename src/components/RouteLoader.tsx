"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/gsap";
import { skipIntro } from "@/lib/intro";

// Pages that get a loading screen when you open them from somewhere else on the site
const SECTIONS: { path: string; label: string }[] = [
  { path: "/lab", label: "Lab" },
  { path: "/notes", label: "Notes" },
];

const HOME_LABELS: Record<string, string> = {
  "#about": "About",
  "#work": "Work",
  "#experience": "Experience",
  "#contact": "Contact",
};

const norm = (p: string) => p.replace(/\/+$/, "") || "/";
const sectionOf = (p: string) => SECTIONS.find((s) => p === s.path || p.startsWith(`${s.path}/`));

export default function RouteLoader() {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState({ show: false, label: "" });
  const waiting = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      const here = sectionOf(norm(window.location.pathname));
      const dest = sectionOf(norm(url.pathname));
      let label: string;
      if (dest) {
        if (dest.path === here?.path) return;
        label = dest.label;
      } else if (norm(url.pathname) === "/" && here) {
        // Back to a part of the home page from Lab or Notes
        label = HOME_LABELS[url.hash] ?? "Home";
        skipIntro();
      } else return;

      e.preventDefault();
      waiting.current = true;
      setState({ show: true, label });
      const target = url.pathname + url.search + url.hash;
      window.setTimeout(() => router.push(target), prefersReducedMotion() ? 150 : 800);
      // Safety net: never leave the screen up if the page fails to open
      window.setTimeout(() => {
        if (waiting.current) {
          waiting.current = false;
          setState((s) => ({ ...s, show: false }));
        }
      }, 6000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // The new page is in: hold a moment, then fade the loader away
  useEffect(() => {
    if (!waiting.current) return;
    waiting.current = false;
    const t = window.setTimeout(() => setState((s) => ({ ...s, show: false })), 350);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!state.show}
      className={`fixed inset-0 z-[95] grid place-items-center bg-bg transition-opacity duration-300 ${state.show ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="text-center">
        <p className="display grad text-5xl font-semibold sm:text-7xl">{state.label}</p>
        <div className="mx-auto mt-8 h-[3px] w-56 overflow-hidden rounded-full bg-line/10">
          <span className="route-bar block h-full w-1/2 rounded-full bg-gradient-to-r from-violet to-cyan" />
        </div>
        <p className="sr-only">Loading {state.label}</p>
      </div>
    </div>
  );
}
