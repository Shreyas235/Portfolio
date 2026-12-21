import type { MetadataRoute } from "next";
import { projects } from "@/data/content";
import { publishedNotes } from "@/data/notes";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, priority: 1 },
    { url: `${SITE_URL}/lab`, lastModified: now, priority: 0.5 },
    ...(publishedNotes.length ? [{ url: `${SITE_URL}/notes`, lastModified: now, priority: 0.6 }] : []),
    ...projects.filter((p) => p.caseStudy).map((p) => ({ url: `${SITE_URL}/work/${p.slug}`, lastModified: now, priority: 0.8 })),
    ...publishedNotes.map((n) => ({ url: `${SITE_URL}/notes/${n.slug}`, lastModified: now, priority: 0.6 })),
  ];
}
