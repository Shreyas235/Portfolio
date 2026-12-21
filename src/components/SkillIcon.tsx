import {
  siHtml5, siCss, siJavascript, siReact, siMui, siFigma, siWordpress,
  siAxios, siRedux, siReactrouter, siTailwindcss, siTypescript, siNextdotjs, siGit,
} from "simple-icons";

type Brand = { path: string; hex: string };

// Brand logos (Simple Icons). Keys match the skill names in content.ts.
const brands: Record<string, Brand> = {
  HTML5: siHtml5,
  CSS3: siCss,
  JavaScript: siJavascript,
  "React.js": siReact,
  "Material UI": siMui,
  Figma: siFigma,
  WordPress: siWordpress,
  Axios: siAxios,
  "Redux Toolkit": siRedux,
  "React Router": siReactrouter,
  "Tailwind CSS": siTailwindcss,
  TypeScript: siTypescript,
  "Next.js": siNextdotjs,
  "Git & GitHub": siGit,
};

// Simple line icons for skills that aren't a brand
const line: Record<string, React.ReactNode> = {
  "UI/UX design": <><path d="m12 19 7-7 3 3-7 7-3-3z" /><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><path d="m2 2 7.6 7.6" /><circle cx="11" cy="11" r="2" /></>,
  "Responsive layouts": <><rect x="2" y="4" width="14" height="10" rx="1.5" /><rect x="17" y="8" width="5" height="12" rx="1.2" /><path d="M6 18h6" /></>,
  "SEO basics": <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /><path d="M8 13l2-2 2 1.5 2.5-3" /></>,
  Performance: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="m12 18 4-5" /><circle cx="12" cy="18" r="1" /></>,
  "React Hooks": <><path d="M16 4a3 3 0 1 1-3 3v9a4 4 0 1 1-8 0v-2" /><path d="m3 15 2-2 2 2" /></>,
  "Divi Builder": <><circle cx="12" cy="12" r="9" /><path d="M9.5 7.5h2.2a4.5 4.5 0 0 1 0 9H9.5z" /></>,
};

export default function SkillIcon({ name }: { name: string }) {
  const b = brands[name];
  if (b) {
    return (
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white shadow-sm" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="15" height="15" fill={`#${b.hex}`}>
          <path d={b.path} />
        </svg>
      </span>
    );
  }
  const l = line[name];
  if (!l) return null;
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-violet/15 text-violet" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {l}
      </svg>
    </span>
  );
}
