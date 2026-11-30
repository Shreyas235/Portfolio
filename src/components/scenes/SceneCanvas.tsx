"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { scenes } from "./index";
import { palette } from "./utils";
import type { SceneKey } from "@/data/content";

/**
 * Plays one animated scene on a 2D canvas.
 * - Pauses when off-screen or the tab is hidden
 * - Speeds up on hover
 * - Draws a single still frame for reduced-motion users
 */
export default function SceneCanvas({ scene, className = "", label }: { scene: SceneKey; className?: string; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hover = useRef(false);
  const { resolvedTheme } = useTheme();
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(resolvedTheme !== "light"), [resolvedTheme]);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const draw = scenes[scene];
    const pal = palette(dark);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = false, t = 0, speed = 1, last = performance.now();

    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still || !visible) frame(true);
    };

    const frame = (once = false) => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      speed += ((hover.current ? 2.2 : 1) - speed) * 0.08;
      if (!once) t += dt * speed;
      if (w && h) {
        ctx.save();
        draw(ctx, w, h, still ? 3.2 : t, pal);
        ctx.restore();
      }
      if (!once && visible && !still) raf = requestAnimationFrame(() => frame());
    };

    const start = () => { if (raf || still) return; last = performance.now(); raf = requestAnimationFrame(() => frame()); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden) start(); else stop();
    }, { rootMargin: "100px" });
    io.observe(c);
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    const vis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", vis);
    resize();

    return () => { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [scene, dark]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={`block h-full w-full ${className}`}
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
    />
  );
}
