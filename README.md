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

## Adding a case study

Each project in `src/data/content.ts` can have its own page at `/work/<slug>`.

1. Find the project in `projects` and add a `caseStudy` object (copy the one on **Windreamway CRM**):
   - `summary`, `role` and `timeline` (required)
   - `team` (optional)
   - `sections`: as many as you like, each with a `title` and a list of paragraphs (`body`)
   - `images` (optional): put screenshots in `public/case-studies/<slug>/` and list them with `src`, `alt` and an optional `caption`
   - `results` (optional): real numbers only, e.g. `{ value: "40%", label: "faster reporting" }`
   - `learnings` (optional): a list of short points
2. Save. A "Read case study" button appears on that project in Selected work, and the page is built automatically.

Good sections to write: the brief (what the client needed), your role, how you approached it, what you built, results, and what you learned.
