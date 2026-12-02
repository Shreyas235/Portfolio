"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const maskId = "moon-" + useId().replace(/:/g, "");
  useEffect(() => setMounted(true), []);
  const dark = mounted ? resolvedTheme === "dark" : false;

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="relative grid h-10 w-10 place-items-center rounded-full border border-line/20 transition-colors hover:border-violet"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle
            cx={dark ? 17 : 30}
            cy={dark ? 7 : -6}
            r="6"
            fill="black"
            style={{ transition: "all .5s cubic-bezier(.7,0,.3,1)" }}
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={dark ? 8 : 5}
          fill="currentColor"
          stroke="none"
          mask={`url(#${maskId})`}
          style={{ transition: "r .5s cubic-bezier(.7,0,.3,1)" }}
        />
        <g
          style={{
            transition: "opacity .4s, transform .5s",
            opacity: dark ? 0 : 1,
            transform: dark ? "rotate(-45deg) scale(.6)" : "none",
            transformOrigin: "center",
          }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2" x2="12" y2="4.2" transform={`rotate(${a} 12 12)`} strokeLinecap="round" />
          ))}
        </g>
      </svg>
    </button>
  );
}
