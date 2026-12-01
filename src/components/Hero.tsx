"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { profile, socials } from "@/data/content";
import Magnetic from "./Magnetic";
import { GitHubIcon, LinkedInIcon } from "./Icons";

function RotatingRole() {
  const [i, setI] = useState(0);
  const [text, setText] = useState(profile.roles[0]);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const run = async (idx: number) => {
      const word = profile.roles[idx];
      const next = profile.roles[(idx + 1) % profile.roles.length];
      const wait = (ms: number) => new Promise((r) => (timer = setTimeout(r, ms)));
      await wait(2400);
      for (let n = word.length; n >= 0 && !cancelled; n--) { setText(word.slice(0, n)); await wait(35); }
      for (let n = 1; n <= next.length && !cancelled; n++) { setText(next.slice(0, n)); await wait(60); }
      if (!cancelled) { setI((idx + 1) % profile.roles.length); }
    };
    run(i);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [i]);

  return (
    <p className="font-display text-lg font-medium sm:text-2xl" aria-label={profile.roles.join(" and ")}>
      <span aria-hidden="true">{text}</span>
      <span aria-hidden="true" className="ml-1 inline-block h-[1em] w-[2px] translate-y-[3px] animate-pulse bg-violet" />
    </p>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.set(".hero-word", { yPercent: 115 });
      gsap.set(".hero-fade", { autoAlpha: 0, y: 24 });

      const words = root.current!.querySelectorAll(".hero-word");
      const fades = root.current!.querySelectorAll(".hero-fade");
      const stop = onIntroDone(() => {
        gsap.timeline()
          .to(words, { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.1 })
          .to(fades, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }, "-=0.7");
      });

      // Name drifts up and fades as you leave the hero
      gsap.to(".hero-name", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return stop;
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className="relative z-10 flex min-h-[100svh] flex-col justify-end pb-14 pt-28 sm:justify-center sm:pb-10">
      <div className="wrap">
        <p className="hero-fade mb-4 text-muted">Hi, I&apos;m</p>
        <h1 className="hero-name display font-semibold text-[11.2vw] sm:text-[10vw] lg:text-[8.2rem]" aria-label={profile.name}>
          {[profile.firstName, profile.lastName].map((w) => (
            <span key={w} aria-hidden="true" className="reveal-mask block whitespace-nowrap">
              <span className="hero-word reveal-word">{w}</span>
            </span>
          ))}
        </h1>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-xl">
            <div className="hero-fade"><RotatingRole /></div>
            <p className="hero-fade mt-4 text-lg text-muted sm:text-xl">{profile.intro}</p>
            <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
              <Magnetic><a href="#work" className="btn btn-solid">See my work</a></Magnetic>
              <Magnetic><a href="#contact" className="btn btn-ghost">Contact me</a></Magnetic>
              <Magnetic><a href={profile.resume} download className="btn btn-ghost">Download resume</a></Magnetic>
              <span className="ml-1 flex gap-2">
                <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-11 w-11 place-items-center rounded-full border border-line/20 transition-colors hover:border-violet hover:text-violet"><LinkedInIcon /></a>
                <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-11 w-11 place-items-center rounded-full border border-line/20 transition-colors hover:border-violet hover:text-violet"><GitHubIcon /></a>
              </span>
            </div>
          </div>
          <div className="hero-fade max-w-xs border-l border-violet/60 pl-5">
            <p className="font-display text-base font-semibold"><span className="grad">{profile.workflow.title}</span></p>
            <p className="mt-1 text-[0.95rem] text-muted">{profile.workflow.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
