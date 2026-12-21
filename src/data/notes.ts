/**
 * Notes (short blog posts). Each note gets a page at /notes/<slug>.
 *
 * To add one, copy an entry below and change it. A note is made of blocks:
 *   { type: "p", text }              paragraph. Wrap words in `backticks` for inline code.
 *   { type: "h", text }              sub-heading
 *   { type: "list", items: [...] }   bullet list
 *   { type: "code", code, lang? }    code snippet
 *
 * draft: true keeps a note off the live site. It still shows while you run `npm run dev`,
 * so you can read it on the page before publishing. Remove it (or set false) to publish.
 */

export type NoteBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; code: string; lang?: string };

export type Note = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  tags: string[];
  draft?: boolean;
  blocks: NoteBlock[];
};

export const notes: Note[] = [
  {
    slug: "scroll-driven-3d-shape",
    title: "How the 3D shape on my portfolio follows you down the page",
    date: "2026-12-02",
    summary:
      "One shape travels through every section of my site and turns from a wireframe into solid glass as you scroll. Here's how it works with Three.js, GSAP ScrollTrigger and Lenis.",
    tags: ["Three.js", "GSAP", "Next.js"],
    draft: false,
    blocks: [
      {
        type: "p",
        text: "When I rebuilt my portfolio I wanted one idea to tie the whole page together. My work always starts as a wireframe in Figma and ends as a finished build, so the page has one 3D shape that starts as a wireframe at the top and slowly becomes solid, glossy glass by the time you reach the contact section. It also moves to a new spot in each section so it never sits on top of the text.",
      },
      { type: "h", text: "The stack" },
      {
        type: "list",
        items: [
          "Next.js with a static export, so the site is plain files and loads fast anywhere",
          "React Three Fiber and drei for the 3D scene",
          "GSAP ScrollTrigger to tie the animation to the scroll position",
          "Lenis for smooth scrolling",
        ],
      },
      { type: "h", text: "One pose per section" },
      {
        type: "p",
        text: "Instead of animating the 3D object directly, I describe where it should be in each section as a small object I call a pose: its position as a fraction of the screen, its size, its rotation and a `morph` value from 0 (wireframe) to 1 (solid).",
      },
      {
        type: "code",
        lang: "ts",
        code: `type Pose = { x: number; y: number; s: number; morph: number; rot: number; dim: number };

const desktop: Record<string, Pose> = {
  top:     { x: 0.25, y: 0.1,  s: 0.95, morph: 0,    rot: 0,   dim: 1 },
  about:   { x: -0.3, y: -0.2, s: 0.5,  morph: 0.35, rot: 1.2, dim: 1 },
  // ...one entry for every section
  contact: { x: 0.3,  y: -0.14, s: 0.85, morph: 1,   rot: 7.2, dim: 1 },
};`,
      },
      {
        type: "p",
        text: "Using fractions of the screen instead of pixels means the same numbers work on any screen size. Phones get their own set of poses, where the shape is smaller and dimmed so the text stays readable.",
      },
      { type: "h", text: "Letting the scroll drive it" },
      {
        type: "p",
        text: "For each section, GSAP tweens a single shared pose object from the previous section's pose to the next one. With `scrub`, the tween's progress follows the scrollbar instead of time, so scrolling back up plays it in reverse.",
      },
      {
        type: "code",
        lang: "ts",
        code: `gsap.fromTo(pose, { ...poses[order[i - 1]] }, {
  ...poses[order[i]],
  ease: "none",
  immediateRender: false,
  scrollTrigger: { trigger: el, start: "top bottom", end: "top 20%", scrub: 1 },
});`,
      },
      {
        type: "p",
        text: "GSAP doesn't care that `pose` is a plain JavaScript object and not an element. It just changes the numbers. The 3D scene reads those numbers on every frame.",
      },
      { type: "h", text: "Smoothing it in the render loop" },
      {
        type: "p",
        text: "Inside React Three Fiber's `useFrame`, the mesh doesn't jump straight to the pose. It eases toward it with `THREE.MathUtils.damp`, which keeps the movement soft even if you scroll fast. The pose's `morph` value fades the solid material in and the wireframe out at the same time.",
      },
      {
        type: "code",
        lang: "ts",
        code: `useFrame((state, delta) => {
  g.position.x = THREE.MathUtils.damp(g.position.x, pose.x * viewport.width, 4, delta);
  g.position.y = THREE.MathUtils.damp(g.position.y, pose.y * viewport.height, 4, delta);
  solid.current.opacity = pose.morph * pose.dim;
  wire.current.opacity = (1 - pose.morph) * 0.9 * pose.dim + 0.06 * pose.dim;
});`,
      },
      { type: "h", text: "Making Lenis and ScrollTrigger agree" },
      {
        type: "p",
        text: "Smooth scrolling libraries move the page on their own schedule, which can make scroll animations stutter. The fix is to run Lenis from GSAP's ticker and tell ScrollTrigger to update every time Lenis scrolls, so both use the same clock.",
      },
      {
        type: "code",
        lang: "ts",
        code: `const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);`,
      },
      { type: "h", text: "Keeping it fast and kind" },
      {
        type: "list",
        items: [
          "The 3D code loads with `next/dynamic` and `ssr: false`, so it's split out of the main bundle and never blocks the first paint.",
          "Phones render at a lower pixel ratio to save battery.",
          "If someone has reduced motion turned on in their system settings, the shape stops distorting and spinning, Lenis is switched off, and the page renders a calm static version.",
        ],
      },
      { type: "h", text: "What I'd tell someone trying this" },
      {
        type: "p",
        text: "Animate data, not objects. Once the shape's state was a handful of numbers per section, tuning it became editing a table instead of fighting animation code, and adding a new section was one more line.",
      },
    ],
  },
];

const isDev = process.env.NODE_ENV === "development";

/** Notes visible on the site, newest first. Drafts only show in `npm run dev`. */
export const publishedNotes = notes
  .filter((n) => isDev || !n.draft)
  .sort((a, b) => b.date.localeCompare(a.date));

export function formatNoteDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Rough reading time at 220 words per minute */
export function readingTime(note: Note) {
  const words = note.blocks
    .map((b) => (b.type === "list" ? b.items.join(" ") : b.type === "code" ? b.code : b.text))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
