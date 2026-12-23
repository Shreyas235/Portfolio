"use client";

// Tiny signal so the hero waits for the preloader to finish.
let done = false;
const subs = new Set<() => void>();

export function markIntroDone() {
  if (done) return;
  done = true;
  subs.forEach((fn) => fn());
  subs.clear();
}

export function onIntroDone(fn: () => void) {
  if (done) {
    fn();
    return () => {};
  }
  subs.add(fn);
  return () => subs.delete(fn);
}

// Set when you reach the home page by clicking a link from Lab or Notes: the intro is for the first visit only
let skip = false;
export const skipIntro = () => { skip = true; };
export const shouldSkipIntro = () => skip;
