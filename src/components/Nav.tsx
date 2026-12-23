"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import AvailableBadge from "./AvailableBadge";
import { profile } from "@/data/content";
import { publishedNotes } from "@/data/notes";
import ResumeLink from "./ResumeLink";

const sectionLinks = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
];

// Separate pages. Notes only appears once at least one note is published.
const pageLinks = [
  { href: "/lab", label: "Lab" },
  ...(publishedNotes.length ? [{ href: "/notes", label: "Notes" }] : []),
];

function DownloadIcon() {
  return (
    <svg className="resume-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
    </svg>
  );
}

// On the home page these are ordinary anchors (smooth scrolling). Elsewhere they navigate inside the app,
// so the site does not reload and the intro does not play again.
function SectionLink({ href, className, onClick, children, ...rest }: { href: string; className?: string; onClick?: () => void; children: React.ReactNode; "aria-label"?: string }) {
  const pathname = usePathname();
  if (pathname === "/") return <a href={href} className={className} onClick={onClick} {...rest}>{children}</a>;
  return <Link href={href} className={className} onClick={onClick} {...rest}>{children}</Link>;
}

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 400);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const linkClass = (active: boolean) =>
    `group relative text-[0.95rem] transition-colors hover:text-ink ${active ? "text-ink" : "text-muted"}`;
  const underline = (active: boolean) =>
    `absolute -bottom-1 left-0 h-px w-full bg-violet transition-transform duration-300 ${
      active ? "scale-x-100" : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-500 ${
        hidden && !open ? "-translate-y-full" : ""
      } ${scrolled || open ? "border-line/10 bg-bg/85 backdrop-blur-md" : "border-transparent"}`}
    >
      <div
        className="wrap flex items-center justify-between gap-4 py-4"
      >
        <div className="flex items-center gap-4">
          <SectionLink href="/#top" className="font-display text-lg font-semibold tracking-tight" aria-label="Back to top">
            {profile.initials}
          </SectionLink>
          <AvailableBadge className="hidden xl:inline-flex" />
        </div>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {sectionLinks.map((l) => (
            <SectionLink key={l.href} href={l.href} className={linkClass(false)}>
              {l.label}
              <span className={underline(false)} />
            </SectionLink>
          ))}
          {pageLinks.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(isActive(l.href))} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
              <span className={underline(isActive(l.href))} />
            </Link>
          ))}
          <ResumeLink className="btn-resume">
            <DownloadIcon /> <span>Resume</span>
          </ResumeLink>
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ResumeLink className="btn-resume" label="Download resume">
            <DownloadIcon /> <span>Resume</span>
          </ResumeLink>
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="grid h-10 w-10 place-items-center rounded-full border border-line/20"
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-px w-5 bg-current transition-transform ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px w-5 bg-current transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={`md:hidden overflow-hidden bg-bg transition-[max-height] duration-500 ${open ? "max-h-[32rem]" : "max-h-0"}`}
      >
        <div className="wrap flex flex-col gap-1 pb-6">
          {sectionLinks.map((l) => (
            <SectionLink key={l.href} href={l.href} onClick={() => setOpen(false)} className="display py-2 text-3xl">
              {l.label}
            </SectionLink>
          ))}
          {pageLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="display py-2 text-3xl">
              {l.label}
            </Link>
          ))}
          <AvailableBadge className="mt-4 self-start" />
        </div>
      </nav>
    </header>
  );
}
