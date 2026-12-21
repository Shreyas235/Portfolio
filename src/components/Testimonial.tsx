"use client";

import { useSiteDoc, type TestimonialDoc } from "@/lib/siteDoc";

/** Hidden until you switch it on in /admin and add a real quote. */
export default function Testimonial() {
  const t = useSiteDoc<TestimonialDoc>("testimonial");
  if (!t?.enabled || !t.quote?.trim() || !t.name?.trim()) return null;

  return (
    <section aria-label="Testimonial" className="relative z-10 py-24 sm:py-32">
      <div className="wrap fade-in">
        <figure className="glass mx-auto max-w-4xl rounded-[2rem] p-8 sm:p-14">
          <blockquote className="display text-2xl font-medium leading-snug sm:text-4xl">&ldquo;{t.quote}&rdquo;</blockquote>
          <figcaption className="mt-8 text-muted">
            <span className="font-medium text-ink">{t.name}</span>
            {t.role ? `, ${t.role}` : ""}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
