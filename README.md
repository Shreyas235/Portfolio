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

## Contact form

The form in the Contact section sends messages to your inbox through [Web3Forms](https://web3forms.com) (free, works on static hosting).
Get an access key there (enter your email, the key arrives by email) and paste it into `contact.web3formsKey` in `src/data/content.ts`.
Until a key is set, the form opens the visitor's email app with their message filled in.

## Availability badge

`profile.available` in `src/data/content.ts` shows the "Available for work" badge in the hero, nav and mobile menu. Set it to `false` to hide it, or change the wording with `availableLabel`.

## Notes (blog)

Posts live in `src/data/notes.ts`, one object per post, and each gets a page at `/notes/<slug>`. The file explains the block types (paragraphs, headings, lists, code).
`draft: true` keeps a post off the live site but still shows it in `npm run dev`. The Notes link in the nav only appears once at least one post is published.

## Lab

`/lab` holds small interactive experiments, defined in `src/components/Lab.tsx`. To add one, write a small component and add an entry to the `experiments` list.
