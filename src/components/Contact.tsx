"use client";

import { contact, profile, socials } from "@/data/content";
import RevealText from "./RevealText";
import Magnetic from "./Magnetic";
import ContactForm from "./ContactForm";
import { GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from "./Icons";
import ResumeLink from "./ResumeLink";

const links = [
  { href: socials.whatsapp, label: "WhatsApp", Icon: WhatsAppIcon },
  { href: socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: socials.email, label: "Email", Icon: MailIcon },
  { href: socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: socials.github, label: "GitHub", Icon: GitHubIcon },
];

export default function Contact() {
  return (
    <section id="contact" className="relative z-10 flex min-h-[100svh] flex-col justify-between pt-32">
      <div className="wrap">
        <RevealText text={contact.heading} gradient={contact.headingGradient} className="display max-w-5xl text-[13vw] font-semibold sm:text-[9vw] lg:text-[8.5rem]" />
        <p className="mt-8 max-w-xl text-xl text-muted">{contact.text}</p>

        <div className="mt-14 grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-[auto_auto] xl:justify-start">
              <div>
                <p className="text-[0.95rem] text-muted">Email</p>
                <a href={socials.email} className="mt-1 block whitespace-nowrap text-base font-medium underline-offset-4 hover:text-violet hover:underline sm:text-lg">
                  {profile.email}
                </a>
              </div>
              <div>
                <p className="text-[0.95rem] text-muted">Phone</p>
                <a href={`tel:+${profile.phoneRaw}`} className="mt-1 block whitespace-nowrap text-base font-medium underline-offset-4 hover:text-violet hover:underline sm:text-lg">
                  {profile.phone}
                </a>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-3">
              <Magnetic><a href={socials.whatsapp} target="_blank" rel="noreferrer" className="btn btn-solid btn-whatsapp"><WhatsAppIcon /> Send on WhatsApp</a></Magnetic>
              <Magnetic><a href={socials.email} className="btn btn-ghost"><MailIcon /> Send an email</a></Magnetic>
              <Magnetic><ResumeLink className="btn btn-ghost">Download resume</ResumeLink></Magnetic>
            </div>
          </div>
          <ContactForm />
        </div>
      </div>

      <footer className="wrap mt-24 flex flex-col gap-6 border-t border-line/15 py-8 sm:flex-row sm:items-center sm:justify-between">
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
        <p className="text-[0.95rem] text-muted">© {new Date().getFullYear()} {profile.name}, {profile.location}</p>
        <a href="#top" className="text-[0.95rem] font-medium hover:text-violet">Back to top ↑</a>
      </footer>
    </section>
  );
}
