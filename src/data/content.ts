// All site text lives here. Edit this file to change content — no component changes needed.

export type SceneKey =
  | "crm"
  | "bks"
  | "music"
  | "health"
  | "hotel"
  | "realestate"
  | "agro"
  | "construction"
  | "team";

export const profile = {
  name: "Shreyas Kowndinya R",
  firstName: "Shreyas",
  lastName: "Kowndinya R",
  initials: "SKR",
  roles: ["Frontend Developer", "UI/UX Designer"],
  intro:
    "I design and build fast, good-looking websites and web apps that people enjoy using.",
  workflow: {
    title: "Figma → React",
    text: "Pixel-perfect in Figma, production-ready in React. One workflow, from layout to launch.",
  },
  location: "Mysuru, Karnataka",
  email: "skowndinya518@gmail.com",
  phone: "+91 99017 87660",
  phoneRaw: "919901787660",
  // The file in /public. Spaces in the file name are written as %20 in the link.
  resume: "/Shreyas_Kowndinya%20Resume.pdf",
  /** Shows the "Available for work" badge in the nav and hero. Set to false when you're not looking. */
  available: true,
  availableLabel: "Available for work",
};

export const socials = {
  linkedin: "https://www.linkedin.com/in/shreyas-kowndinya-r-89811528a",
  github: "https://github.com/Shreyas235",
  whatsapp: "https://wa.me/919901787660",
  instagram: "https://www.instagram.com/_shreyas_kowndinya_",
  email: "mailto:skowndinya518@gmail.com",
};

export const about = {
  status: "Open to internships and entry-level roles",
  text: "I'm a frontend developer and UI/UX designer who builds responsive, user-friendly websites and web apps. I work with HTML5, CSS3, JavaScript, React.js and WordPress, and design in Figma. I've delivered around 10 client websites, and I enjoy turning ideas into clean, intuitive digital experiences. I'm always learning, sharpening my JavaScript through daily problem solving and going deeper into React and TypeScript. I'm looking for an internship or entry-level role where I can grow with a team and build products people enjoy using.",
  stats: [
    { value: 10, suffix: "+", label: "Client websites" },
    { value: 1, suffix: "+", label: "Year building for clients" },
    { value: 5, suffix: "+", label: "Live sites" },
  ],
};

export const skills = [
  { group: "Build", items: ["HTML5", "CSS3", "JavaScript", "React.js", "Material UI"] },
  { group: "Design", items: ["Figma", "UI/UX design", "Responsive layouts"] },
  { group: "Websites", items: ["WordPress", "Divi Builder", "SEO basics", "Performance"] },
  {
    group: "Learning now",
    items: ["React Hooks", "React Router", "Axios", "Redux Toolkit", "Tailwind CSS", "TypeScript", "Next.js", "Git & GitHub"],
  },
];

export const marquee = [
  ["React", "Next.js", "JavaScript", "TypeScript", "Figma", "HTML5", "CSS3"],
  ["UI/UX", "Tailwind CSS", "GSAP", "Three.js", "Material UI", "Responsive", "Performance"],
];

/**
 * A case study turns a project into its own page at /work/<slug>.
 * Add `caseStudy` to any project below and the page is generated automatically.
 * Sections, screenshots, results and learnings are optional — leave them out and they are not shown.
 */
export type CaseStudy = {
  summary: string;
  role: string;
  timeline: string;
  team?: string;
  sections: { title: string; body: string[] }[];
  /** Screenshots: put files in /public/case-studies/<slug>/ and list them here */
  images?: { src: string; alt: string; caption?: string }[];
  /** Real numbers only, e.g. { value: "40%", label: "faster report generation" } */
  results?: { value: string; label: string }[];
  learnings?: string[];
};

export type Project = {
  slug: string;
  name: string;
  stack: string[];
  description: string;
  points?: string[];
  url?: string;
  scene: SceneKey;
  caseStudy?: CaseStudy;
};

export const projects: Project[] = [
  {
    slug: "windreamway-crm",
    name: "Windreamway",
    stack: ["React.js", "Material UI"],
    description:
      "A responsive frontend to manage customers, promoters, memberships and payments, with admin dashboards connected to the backend APIs and login.",
    points: [
      "Admin dashboards with filters, search, data tables and PDF reports",
      "Connected to the backend APIs and login, working with the backend team",
      "Reusable components on a consistent design system",
    ],
    url: "https://windreamway.com",
    scene: "crm",
    caseStudy: {
      summary:
        "A CRM and membership management system for Windreamway. Admins manage customers, promoters, memberships and payments from one dashboard, with filters, searchable tables and PDF reports.",
      role: "Frontend developer",
      timeline: "Completed, live",
      team: "Me on the frontend, working with the backend team",
      sections: [
        {
          title: "The brief",
          body: [
            "Windreamway needed one place to run their membership business: customers, promoters, memberships and payments, all handled by admins day to day.",
          ],
        },
        {
          title: "What I built",
          body: [
            "A responsive frontend in React.js and Material UI, with admin dashboards for every part of the business.",
            "Data tables with filters and search so admins can find any member or payment quickly, plus PDF reports for exports.",
            "The dashboards are connected to the backend APIs and the login.",
          ],
        },
        {
          title: "How I approached it",
          body: [
            "I built a set of reusable components on a consistent design system, so every new screen looks and behaves the same and the app stays easy to maintain as it grows.",
            "I worked with the backend team to integrate the APIs and authentication, turning each workflow into screens admins can follow without training.",
          ],
        },
      ],
    },
  },
  {
    slug: "bks-team-app",
    name: "BK's Team App",
    stack: ["React", "Vite", "Firebase (Auth, Firestore)", "PWA"],
    description:
      "A team management web app with sign-in, a cloud database, push notifications and install-on-phone support. Built with Claude.",
    points: [
      "Team chat with voice messages",
      "Google Calendar sync and Excel contact import",
      "Installs on the phone like an app and sends push notifications",
    ],
    url: "https://team.bkstechsolutions.com",
    scene: "team",
    caseStudy: {
      summary:
        "An internal web app that BK's Tech Solutions uses to run the team: sign-in, a cloud database, team chat, a personal planner and notifications, installed on everyone's phone.",
      role: "Frontend developer, built with Claude",
      timeline: "Live, used by the team",
      sections: [
        {
          title: "The brief",
          body: [
            "The team needed one app to talk, keep track of work and stay in sync, instead of spreading it across chat groups and spreadsheets.",
          ],
        },
        {
          title: "What it does",
          body: [
            "People sign in with their own account. Data lives in a cloud database (Firebase Auth and Firestore), so everyone sees the same thing in real time.",
            "It includes team chat with voice messages, push notifications, Google Calendar sync and Excel contact import.",
            "It is a PWA, so the team installs it on their phones and gets notifications like a normal app.",
          ],
        },
        {
          title: "How I built it",
          body: [
            "I built it in React and Vite with Claude as my AI pair programmer, using it to build, debug and learn faster. I decided what the app should do, tested it with the team and kept refining it.",
          ],
        },
      ],
    },
  },
  {
    slug: "bks-tech-solutions",
    name: "BK's Tech Solutions Website",
    stack: ["React", "React Router", "Material UI", "Vite", "PHP", "MySQL"],
    description:
      "The company website, with service pages, an animated hero section and a layout that adapts to phones, tablets and desktops. Built with Claude.",
    points: [
      "Lead capture forms",
      "Admin dashboard with visitor tracking",
    ],
    url: "https://bkstechsolutions.com",
    scene: "bks",
    caseStudy: {
      summary:
        "The company website for BK's Tech Solutions: service pages, an animated hero section, lead capture forms and an admin dashboard with visitor tracking.",
      role: "Frontend developer, built with Claude",
      timeline: "Live",
      sections: [
        {
          title: "The brief",
          body: [
            "BK's Tech Solutions needed a website that explains its services clearly and turns visitors into enquiries.",
          ],
        },
        {
          title: "What I built",
          body: [
            "Service pages and an animated hero section, in a layout that adapts to phones, tablets and desktops.",
            "Lead capture forms that save enquiries, and an admin dashboard with visitor tracking so the team can see who is visiting.",
          ],
        },
        {
          title: "How I built it",
          body: [
            "The frontend is React, React Router and Material UI on Vite, with PHP and MySQL behind the forms and the dashboard. I built it with Claude's help.",
          ],
        },
      ],
    },
  },
];

export const liveSites: {
  industry: string;
  name: string;
  description: string;
  domain: string;
  scene: SceneKey;
}[] = [
  {
    industry: "Healthcare",
    name: "Reha Diagnostics",
    description:
      "Reha Diagnostics Center is a diagnostic center focused on dependable testing and patient care, with a clean website that helps patients find services and reach the center easily.",
    domain: "rehadiagnostics.com",
    scene: "health",
  },
  {
    industry: "Hospitality",
    name: "Nityotsava Residency",
    description:
      "Nityotsava Residency is a hotel and restaurant offering comfortable stays and dining, with a welcoming website that shows the property and makes booking enquiries simple.",
    domain: "nityotsavaresidency.com",
    scene: "hotel",
  },
  {
    industry: "Real estate",
    name: "Ananta Habitat",
    description:
      "Ananta Habitat is a builders and developers company creating residential spaces, with a website that presents its projects clearly and builds buyer trust.",
    domain: "ananthabitat.com",
    scene: "realestate",
  },
  {
    industry: "Food processing",
    name: "Vegwings Agro Pvt. Ltd.",
    description:
      "Vegwings Agro prepares fresh vegetables and fruits, cutting, processing and packing them with strict hygiene. The website presents the company and its products.",
    domain: "vegwingsagro.com",
    scene: "agro",
  },
  {
    industry: "Construction",
    name: "Raksha Engineers",
    description:
      "Raksha Engineers is a development and construction company, with a professional website that showcases its work and makes it easy for clients to get in touch.",
    domain: "rakshaengineers.com",
    scene: "construction",
  },
];

export const experience = [
  {
    role: "Frontend Web Developer",
    company: "BK'S Tech Solutions",
    period: "Apr 2025 – Present",
    type: "Full-time",
    points: [
      "Build responsive websites, landing pages and web applications using HTML5, CSS3, JavaScript, React.js and WordPress (Divi Builder).",
      "Built around 10 client websites, mostly in WordPress, extended with custom HTML, CSS and JavaScript.",
      "Design UI/UX for web applications in Figma and build the designs in code, from layout to final interface.",
      "Work directly with clients to turn business requirements into user-friendly, visually appealing interfaces.",
      "Apply SEO best practices, performance optimization and mobile-first design so sites work well on every device.",
      "Collaborate with the development team to deliver scalable web solutions.",
    ],
  },
];

export const education = [
  {
    degree: "BSc in Computer Science",
    school: "NIE First Grade College, Mysuru",
    period: "2020 – 2025",
  },
];

export const contact = {
  heading: "Let's build something",
  /** Words in the heading shown in the gradient */
  headingGradient: ["something"],
  text: "Open to frontend internships and entry-level roles in Bengaluru and Mysuru.",
  /**
   * The contact form sends messages to your inbox through Web3Forms (free, works on static hosting).
   * Get a key at https://web3forms.com (enter your email, the key arrives by email) and paste it here.
   * This key is safe to keep in the code: it can only send messages to you.
   * While it is empty, the form opens the visitor's email app with the message filled in instead.
   */
  web3formsKey: "5c39cfd5-ba9f-4c7a-8345-ecd66f39235d",
};

/** "How I work" section on the home page */
export const workProcess = {
  heading: "How I work",
  intro: "The same four steps on every project, whether it's a five-page business site or a full web app.",
  steps: [
    {
      title: "Understand",
      text: "I start by learning what the business needs: who the site is for, what visitors should do, and what content and references the client already has.",
    },
    {
      title: "Design",
      text: "I design the layout and interface in Figma, mobile and desktop, and review it with the client before any code is written. Changes here are cheap.",
    },
    {
      title: "Build",
      text: "I build the approved design in React or WordPress with reusable components, so it matches the Figma file and stays easy to update.",
    },
    {
      title: "Launch",
      text: "Before launch I test on real phones and browsers, tune speed and SEO basics, then deploy and hand over so the client can manage it.",
    },
  ],
};
