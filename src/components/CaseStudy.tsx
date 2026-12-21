"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { Project } from "@/data/content";
import RevealText from "./RevealText";
import SceneCanvas from "./scenes/SceneCanvas";
import Magnetic from "./Magnetic";
import ProjectExtras from "./ProjectExtras";

export default function CaseStudy({ project, next }: { project: Project; next: Project }) {
  const root = useRef<HTMLElement>(null);
  const cs = project.caseStudy!;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = (s: string) => root.current!.querySelectorAll(s);
      gsap.from(q(".cs-fade"), { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.2 });
      // Hero scene opens up from a smaller frame as you scroll
      gsap.fromTo(q(".cs-media"), { clipPath: "inset(6% 8% 6% 8% round 28px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 28px)",
        ease: "none",
        scrollTrigger: { trigger: q(".cs-media")[0], start: "top 85%", end: "top 25%", scrub: true },
      });
      q(".cs-block").forEach((b) => {
        gsap.from(b.querySelectorAll(".cs-item"), {
          y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: b, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  const meta = [
    { label: "Role", value: cs.role },
    { label: "Timeline", value: cs.timeline },
    ...(cs.team ? [{ label: "Team", value: cs.team }] : []),
    { label: "Stack", value: project.stack.join(", ") },
  ];

  return (
    <main ref={root} className="relative z-10 pb-10 pt-28 sm:pt-36">
      <div className="wrap">
        <Link href="/#work" className="cs-fade inline-flex items-center gap-2 text-[0.95rem] text-muted transition-colors hover:text-violet">
          <span aria-hidden="true">←</span> All work
        </Link>
        <p className="cs-fade mt-10 text-muted">Case study</p>
        <RevealText as="h1" text={project.name} className="display mt-3 text-[12vw] font-semibold sm:text-[8vw] lg:text-[7rem]" />
        <p className="cs-fade mt-8 max-w-3xl text-xl leading-relaxed text-muted sm:text-2xl">{cs.summary}</p>

        <dl className="cs-fade mt-12 grid gap-6 border-t border-line/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className="text-[0.95rem] text-muted">{m.label}</dt>
              <dd className="mt-1 font-medium">{m.value}</dd>
            </div>
          ))}
        </dl>
        {project.url && (
          <a href={project.url} target="_blank" rel="noreferrer" className="cs-fade btn btn-solid mt-10">
            Visit live site <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      <div className="mt-16 px-3 sm:px-6">
        <div className="cs-media mx-auto aspect-[16/9] max-w-[1500px] overflow-hidden rounded-[28px]" data-cursor>
          <SceneCanvas scene={project.scene} label={`Animated illustration for ${project.name}`} />
        </div>
      </div>

      <div className="wrap mt-24 space-y-24 sm:mt-32 sm:space-y-32">
        {cs.sections.map((s) => (
          <section key={s.title} className="cs-block grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <RevealText text={s.title} className="display text-3xl font-semibold sm:text-5xl lg:sticky lg:top-32 lg:self-start" />
            <div className="space-y-5">
              {s.body.map((para) => (
                <p key={para} className="cs-item text-lg leading-relaxed text-muted sm:text-xl">{para}</p>
              ))}
            </div>
          </section>
        ))}

        <ProjectExtras slug={project.slug} />

        {cs.images && cs.images.length > 0 && (
          <section className="cs-block grid gap-10">
            {cs.images.map((img) => (
              <figure key={img.src} className="cs-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} loading="lazy" className="w-full rounded-3xl border border-line/15" />
                {img.caption && <figcaption className="mt-3 text-[0.95rem] text-muted">{img.caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}

        {cs.results && cs.results.length > 0 && (
          <section className="cs-block">
            <RevealText text="Results" className="display text-3xl font-semibold sm:text-5xl" />
            <dl className="mt-10 grid gap-8 sm:grid-cols-3">
              {cs.results.map((r) => (
                <div key={r.label} className="cs-item flex flex-col-reverse border-t border-line/15 pt-6">
                  <dt className="mt-2 text-muted">{r.label}</dt>
                  <dd className="display text-5xl font-semibold"><span className="grad">{r.value}</span></dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {cs.learnings && cs.learnings.length > 0 && (
          <section className="cs-block grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <RevealText text="What I learned" className="display text-3xl font-semibold sm:text-5xl" />
            <ul className="space-y-4">
              {cs.learnings.map((l) => (
                <li key={l} className="cs-item flex gap-3 text-lg text-muted"><span className="mt-[0.7em] h-1 w-3 shrink-0 bg-violet" />{l}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <nav aria-label="Next project" className="wrap mt-32 border-t border-line/15 pt-10">
        <p className="text-muted">Next project</p>
        <Link
          href={next.caseStudy ? `/work/${next.slug}` : "/#work"}
          className="group mt-4 grid items-center gap-8 lg:grid-cols-[1fr_auto]"
        >
          <span className="display grad text-4xl font-semibold transition-opacity group-hover:opacity-80 sm:text-7xl">{next.name}</span>
          <span className="block aspect-[16/10] w-full overflow-hidden rounded-2xl transition-transform duration-500 group-hover:scale-[1.02] lg:w-80">
            <SceneCanvas scene={next.scene} label={`Animated illustration for ${next.name}`} />
          </span>
        </Link>
        <div className="mt-16 flex flex-wrap gap-3 pb-10">
          <Magnetic><Link href="/#contact" className="btn btn-solid">Work with me</Link></Magnetic>
          <Magnetic><Link href="/#work" className="btn btn-ghost">Back to all work</Link></Magnetic>
        </div>
      </nav>
    </main>
  );
}
