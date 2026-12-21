"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { projects } from "@/data/content";
import { useSiteContent } from "@/lib/siteContent";
import RevealText from "./RevealText";
import SceneCanvas from "./scenes/SceneCanvas";

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const site = useSiteContent();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      // Desktop: pin the section and scroll the projects sideways
      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const dist = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: ".work-pin",
            start: "top top",
            end: () => "+=" + dist(),
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".work-media").forEach((m) => {
          gsap.fromTo(m, { clipPath: "inset(12% 12% 12% 12% round 24px)" }, {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
            scrollTrigger: { trigger: m, containerAnimation: tween, start: "left 95%", end: "left 40%", scrub: true },
          });
        });
        gsap.to(".work-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ".work-pin", start: "top top", end: () => "+=" + dist(), scrub: true },
        });
      });

      // Mobile/tablet: simple vertical reveals
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".work-card").forEach((c) => {
          gsap.from(c, { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 85%" } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} className="relative z-10">
      <div className="work-pin lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="wrap flex items-end justify-between pb-10 pt-24 lg:pt-0">
          <RevealText text="Selected work" className="display text-5xl font-semibold sm:text-7xl" />
          <span className="hidden h-px w-40 bg-line/15 lg:block">
            <span className="work-progress block h-px origin-left scale-x-0 bg-violet" />
          </span>
        </div>
        <div ref={track} className="flex flex-col gap-16 px-5 sm:px-8 lg:w-max lg:flex-row lg:gap-10 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))] lg:pr-[10vw]">
          {projects.map((p) => (
            <article key={p.name} className="work-card grid gap-6 lg:w-[min(78vw,1100px)] lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-10">
              <div className="work-media relative aspect-[16/10] overflow-hidden rounded-3xl" data-cursor>
                <SceneCanvas scene={p.scene} label={`Animated illustration for ${p.name}`} />
              </div>
              <div>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[0.9rem] text-muted">
                  {p.stack.map((s) => <li key={s}>{s}</li>)}
                </ul>
                <h3 className="display mt-3 text-3xl font-semibold sm:text-5xl"><span className="grad">{p.name}</span></h3>
                <p className="mt-4 text-lg text-muted">{site?.projects?.[p.slug]?.description ?? p.description}</p>
                {p.points && (
                  <ul className="mt-4 space-y-2 text-[0.98rem]">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex gap-3"><span className="mt-[0.65em] h-1 w-3 shrink-0 bg-violet" />{pt}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  {p.caseStudy && (
                    <Link href={`/work/${p.slug}`} className="btn btn-solid">
                      Read case study
                    </Link>
                  )}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer" className="btn btn-ghost">
                      Visit live site <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
