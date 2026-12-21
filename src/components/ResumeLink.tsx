"use client";

import type { ReactNode } from "react";
import { profile } from "@/data/content";
import { downloadResume } from "@/lib/resume";

/** Resume download link. Works as a normal link, and picks up a resume uploaded from /admin. */
export default function ResumeLink({ className, children, label }: { className?: string; children: ReactNode; label?: string }) {
  return (
    <a
      href={profile.resume}
      download
      className={className}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        void downloadResume(profile.resume);
      }}
    >
      {children}
    </a>
  );
}
