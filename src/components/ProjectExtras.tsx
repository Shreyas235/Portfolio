"use client";

import { useSiteDoc, type ProjectMedia } from "@/lib/siteDoc";

/** Screenshots and results that are managed from /admin. Shows nothing until some are added. */
export default function ProjectExtras({ slug }: { slug: string }) {
  const media = useSiteDoc<ProjectMedia>(`media-${slug}`);
  const images = media?.images?.filter((i) => i.src) ?? [];
  const results = media?.results?.filter((r) => r.label && r.value) ?? [];
  if (!images.length && !results.length) return null;

  return (
    <>
      {images.length > 0 && (
        <section aria-label="Screenshots" className="fade-in grid gap-8 sm:grid-cols-2">
          {images.map((img, i) => (
            <figure key={i} className={images.length % 2 === 1 && i === 0 ? "sm:col-span-2" : ""}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} loading="lazy" className="w-full rounded-3xl border border-line/15" />
            </figure>
          ))}
        </section>
      )}
      {results.length > 0 && (
        <section className="fade-in">
          <h2 className="display text-3xl font-semibold sm:text-5xl">Results</h2>
          <dl className="mt-10 grid gap-8 sm:grid-cols-3">
            {results.map((r, i) => (
              <div key={i} className="flex flex-col-reverse border-t border-line/15 pt-6">
                <dt className="mt-2 text-muted">{r.label}</dt>
                <dd className="display text-5xl font-semibold"><span className="grad">{r.value}</span></dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}
