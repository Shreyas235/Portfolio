"use client";

import { profile } from "@/data/content";
import { useSiteContent } from "@/lib/siteContent";

/** Pulsing "Available for work" pill. Renders nothing when profile.available is false. */
export default function AvailableBadge({ className = "" }: { className?: string }) {
  const site = useSiteContent();
  const available = site?.available ?? profile.available;
  if (!available) return null;
  return (
    <a
      href="/#contact"
      className={`inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[0.85rem] font-medium text-emerald-700 transition-colors hover:border-emerald-500/60 dark:text-emerald-300 ${className}`}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      {site?.availableLabel ?? profile.availableLabel}
    </a>
  );
}
