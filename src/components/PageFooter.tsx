import Link from "next/link";
import { profile, socials } from "@/data/content";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";
import ResumeLink from "./ResumeLink";

/** Small footer for the inner pages (Lab, Notes). */
export default function PageFooter() {
  const links = [
    { href: socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: socials.github, label: "GitHub", Icon: GitHubIcon },
    { href: socials.email, label: "Email", Icon: MailIcon },
  ];
  return (
    <footer className="wrap relative z-10 mt-32 border-t border-line/15 py-10">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="display text-3xl font-semibold sm:text-4xl"><span className="grad">Like what you see?</span></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#contact" className="btn btn-solid">Get in touch</Link>
            <ResumeLink className="btn btn-ghost">Download resume</ResumeLink>
          </div>
        </div>
        <ul className="flex gap-2">
          {links.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("mailto") ? undefined : "_blank"}
                rel="noreferrer"
                aria-label={label}
                className={`social social-${label.toLowerCase()}`}
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-10 text-[0.95rem] text-muted">© {new Date().getFullYear()} {profile.name}, {profile.location}</p>
    </footer>
  );
}
