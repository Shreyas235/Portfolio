# Shreyas Kowndinya R — Portfolio

Next.js 15 + TypeScript + Tailwind, GSAP ScrollTrigger + Lenis smooth scroll, Three.js (React Three Fiber) and dark/light themes.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static export into /out
```

## Edit content

All text, links, projects and stats live in `src/data/content.ts`. Lines marked `TODO` need your input:
- your Instagram URL
- the Music App UI description

Your resume is `public/resume.pdf` — replace it to update the download.

## Where things are

| File | What it does |
|---|---|
| `src/components/Shape.tsx` | The 3D shape that travels through the page (wireframe → solid glass). Poses per section are at the top. |
| `src/components/scenes/*.ts` | The 8 animated project scenes (canvas). One file per project. |
| `src/components/SmoothScroll.tsx` | Lenis + ScrollTrigger sync |
| `src/components/Work.tsx` | Pinned horizontal "Selected work" |
| `src/components/LiveSites.tsx` | Client list with the sticky animated monitor |
| `src/app/globals.css` | Colour tokens for both themes |

Reduced-motion users get a calm static version automatically. Scenes pause when off-screen.

## Deploy to Vercel

Push to GitHub and import the repo at vercel.com/new (framework: Next.js, no settings needed), or run `npx vercel`.
`metadataBase` (used for link-preview image URLs) comes from `NEXT_PUBLIC_SITE_URL` if set, otherwise Vercel's production domain, otherwise `http://localhost:5173`. Set `NEXT_PUBLIC_SITE_URL` when using a custom domain.
