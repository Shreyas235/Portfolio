import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/data/content";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import CaseStudy from "@/components/CaseStudy";

// Only projects that have a caseStudy get a page. With static export, every page is built ahead of time.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.filter((p) => p.caseStudy).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p?.caseStudy) return {};
  return {
    title: `${p.name} — Case study · Shreyas Kowndinya R`,
    description: p.caseStudy.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.name} — Case study`, description: p.caseStudy.summary, url: `/work/${p.slug}`, images: ["/og.png"] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  const project = projects[index];
  if (!project?.caseStudy) notFound();

  // The next project in the list that has a case study, wrapping around to the first
  const withCase = projects.filter((p) => p.caseStudy);
  const at = withCase.findIndex((p) => p.slug === slug);
  const next = withCase[(at + 1) % withCase.length];

  return (
    <>
      <Cursor />
      <Nav />
      <CaseStudy project={project} next={next} />
    </>
  );
}
