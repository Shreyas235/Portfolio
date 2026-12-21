"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { about, profile, projects, skills as defaultSkills } from "@/data/content";
import { ADMIN_UID } from "@/lib/firebaseConfig";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";
import { resetSiteContentCache } from "@/lib/siteContent";
import Overview from "./Overview";
import Planner from "./Planner";
import Notes from "./Notes";
import Focus from "./Focus";
import Jobs from "./Jobs";
import ContentCalendar from "./ContentCalendar";
import ProjectsTab from "./ProjectsTab";
import TestimonialTab from "./TestimonialTab";

const field =
  "mt-2 w-full rounded-2xl border border-line/20 bg-transparent px-4 py-3 text-ink placeholder:text-muted/70 transition-colors focus:border-violet focus:outline-none";

const fmt = (d: Date | null) => (d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "");

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <Background />
      <main className="wrap relative z-10 min-h-screen pb-24 pt-28">{children}</main>
    </>
  );
}

/* ---------- Sign in ---------- */

function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(adminAuth(), String(d.get("email") ?? ""), String(d.get("password") ?? ""));
    } catch {
      setError("Wrong email or password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass mx-auto max-w-md rounded-3xl p-8" aria-label="Admin sign in">
      <h1 className="display text-3xl font-semibold"><span className="grad">Admin</span></h1>
      <p className="mt-2 text-muted">Sign in to manage your portfolio.</p>
      <label className="mt-6 block text-[0.95rem] text-muted">
        Email
        <input name="email" type="email" required autoComplete="username" className={field} />
      </label>
      <label className="mt-5 block text-[0.95rem] text-muted">
        Password
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {error && <p role="alert" className="mt-4 text-[0.95rem] text-red-600 dark:text-red-400">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-solid mt-6 disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

/* ---------- Messages ---------- */

type Msg = { id: string; name: string; email: string; message: string; read: boolean; at: Date | null };

async function loadMessages(): Promise<Msg[]> {
  const snap = await getDocs(query(collection(adminDb(), "messages"), orderBy("createdAt", "desc"), limit(200)));
  return snap.docs.map((d) => {
    const x = d.data() as { name?: string; email?: string; message?: string; read?: boolean; createdAt?: { toDate(): Date } };
    return {
      id: d.id,
      name: String(x.name ?? ""),
      email: String(x.email ?? ""),
      message: String(x.message ?? ""),
      read: !!x.read,
      at: x.createdAt?.toDate?.() ?? null,
    };
  });
}

function Messages({ items, setItems }: { items: Msg[] | null; setItems: (m: Msg[]) => void }) {
  if (!items) return <p className="text-muted">Loading messages…</p>;
  if (!items.length) return <p className="text-muted">No messages yet. They will show up here when someone uses the contact form.</p>;

  async function toggle(m: Msg) {
    await updateDoc(doc(adminDb(), "messages", m.id), { read: !m.read });
    setItems(items!.map((x) => (x.id === m.id ? { ...x, read: !x.read } : x)));
  }
  async function remove(m: Msg) {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return;
    await deleteDoc(doc(adminDb(), "messages", m.id));
    setItems(items!.filter((x) => x.id !== m.id));
  }

  return (
    <ul className="space-y-4">
      {items.map((m) => (
        <li key={m.id} className={`glass rounded-3xl p-6 ${m.read ? "opacity-70" : "border-violet/40"}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-lg font-semibold">
              {m.name} {!m.read && <span className="ml-2 rounded-full bg-violet/15 px-2 py-0.5 text-xs text-violet">New</span>}
            </p>
            <p className="text-[0.9rem] text-muted">{fmt(m.at)}</p>
          </div>
          <a href={`mailto:${m.email}`} className="text-violet underline">{m.email}</a>
          <p className="mt-3 whitespace-pre-wrap">{m.message}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a className="btn btn-solid" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}>Reply</a>
            <button type="button" className="btn btn-ghost" onClick={() => void toggle(m)}>{m.read ? "Mark as unread" : "Mark as read"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => void remove(m)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Content ---------- */

type SkillGroup = { group: string; items: string[] };

const skillsToText = (s: SkillGroup[]) => s.map((g) => `${g.group}: ${g.items.join(", ")}`).join("\n");

function textToSkills(t: string): SkillGroup[] {
  const out: SkillGroup[] = [];
  for (const raw of t.split("\n")) {
    const line = raw.trim();
    const i = line.indexOf(":");
    if (i < 1) continue;
    const items = line.slice(i + 1).split(",").map((x) => x.trim()).filter(Boolean);
    if (items.length) out.push({ group: line.slice(0, i).trim(), items });
  }
  return out;
}

function Content() {
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState(about.status);
  const [text, setText] = useState(about.text);
  const [available, setAvailable] = useState(profile.available);
  const [label, setLabel] = useState(profile.availableLabel);
  const [skillsText, setSkillsText] = useState(skillsToText(defaultSkills));
  const [descs, setDescs] = useState<Record<string, string>>(Object.fromEntries(projects.map((p) => [p.slug, p.description])));
  const [note, setNote] = useState("");

  useEffect(() => {
    (async () => {
      const snap = await getDoc(doc(adminDb(), "siteContent", "main"));
      if (snap.exists()) {
        const d = snap.data() as {
          about?: { status?: string; text?: string };
          available?: boolean;
          availableLabel?: string;
          skills?: SkillGroup[];
          projects?: Record<string, { description?: string }>;
        };
        if (d.about?.status) setStatus(d.about.status);
        if (d.about?.text) setText(d.about.text);
        if (typeof d.available === "boolean") setAvailable(d.available);
        if (d.availableLabel) setLabel(d.availableLabel);
        if (d.skills?.length) setSkillsText(skillsToText(d.skills));
        if (d.projects) {
          setDescs((prev) => {
            const next = { ...prev };
            for (const [slug, v] of Object.entries(d.projects!)) if (v.description) next[slug] = v.description;
            return next;
          });
        }
      }
      setLoaded(true);
    })();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    const skills = textToSkills(skillsText);
    if (!skills.length) {
      setNote("Skills need at least one line like: Build: HTML5, CSS3");
      return;
    }
    setNote("Saving…");
    try {
      await setDoc(doc(adminDb(), "siteContent", "main"), {
        about: { status, text },
        available,
        availableLabel: label,
        skills,
        projects: Object.fromEntries(Object.entries(descs).map(([slug, description]) => [slug, { description }])),
        updatedAt: serverTimestamp(),
      });
      resetSiteContentCache();
      setNote("Saved. Reload the site to see it.");
    } catch {
      setNote("Couldn't save. Check that you are signed in and the rules are published.");
    }
  }

  async function reset() {
    if (!window.confirm("Go back to the text that is built into the site? Your saved changes will be removed.")) return;
    await deleteDoc(doc(adminDb(), "siteContent", "main"));
    resetSiteContentCache();
    setStatus(about.status);
    setText(about.text);
    setAvailable(profile.available);
    setLabel(profile.availableLabel);
    setSkillsText(skillsToText(defaultSkills));
    setDescs(Object.fromEntries(projects.map((p) => [p.slug, p.description])));
    setNote("Back to the built-in text.");
  }

  if (!loaded) return <p className="text-muted">Loading…</p>;

  return (
    <form onSubmit={save} className="glass space-y-6 rounded-3xl p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-semibold">About</h2>
        <label className="mt-4 block text-[0.95rem] text-muted">
          Status line
          <input value={status} onChange={(e) => setStatus(e.target.value)} className={field} />
        </label>
        <label className="mt-4 block text-[0.95rem] text-muted">
          About text
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className={`${field} resize-y`} />
        </label>
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Availability badge</h2>
        <label className="mt-4 flex items-center gap-3 text-[0.95rem]">
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} className="h-5 w-5" />
          Show the badge on the site
        </label>
        <label className="mt-4 block text-[0.95rem] text-muted">
          Badge text
          <input value={label} onChange={(e) => setLabel(e.target.value)} className={field} />
        </label>
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Skills</h2>
        <p className="mt-1 text-[0.9rem] text-muted">One group per line: Group name, a colon, then the skills separated by commas.</p>
        <textarea value={skillsText} onChange={(e) => setSkillsText(e.target.value)} rows={6} className={`${field} resize-y font-mono text-[0.9rem]`} />
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Project descriptions</h2>
        {projects.map((p) => (
          <label key={p.slug} className="mt-4 block text-[0.95rem] text-muted">
            {p.name}
            <textarea
              value={descs[p.slug] ?? ""}
              onChange={(e) => setDescs((d) => ({ ...d, [p.slug]: e.target.value }))}
              rows={3}
              className={`${field} resize-y`}
            />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-solid">Save changes</button>
        <button type="button" onClick={() => void reset()} className="btn btn-ghost">Reset to built-in text</button>
        <p aria-live="polite" className="text-[0.95rem] text-muted">{note}</p>
      </div>
    </form>
  );
}

/* ---------- Resume ---------- */

const MAX_RESUME = 600 * 1024;

function ResumeTab() {
  const [info, setInfo] = useState<{ name: string; size: number; at: Date | null } | null | undefined>(undefined);
  const [note, setNote] = useState("");

  const refresh = useCallback(async () => {
    const snap = await getDoc(doc(adminDb(), "siteContent", "resume"));
    const d = snap.data() as { name?: string; size?: number; updatedAt?: { toDate(): Date } } | undefined;
    setInfo(snap.exists() && d ? { name: d.name ?? "Resume.pdf", size: d.size ?? 0, at: d.updatedAt?.toDate?.() ?? null } : null);
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function upload(e: FormEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") return setNote("Please choose a PDF file.");
    if (file.size > MAX_RESUME) return setNote("That PDF is over 600 KB. Please compress it first.");
    setNote("Uploading…");
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      await setDoc(doc(adminDb(), "siteContent", "resume"), {
        name: file.name,
        size: file.size,
        data: btoa(bin),
        updatedAt: serverTimestamp(),
      });
      setNote("Uploaded. The Resume buttons on the site now download this file.");
      await refresh();
    } catch {
      setNote("Couldn't upload. Check that you are signed in and the rules are published.");
    }
  }

  async function remove() {
    if (!window.confirm("Remove the uploaded resume? The site goes back to its built-in PDF.")) return;
    await deleteDoc(doc(adminDb(), "siteContent", "resume"));
    setNote("Removed. The built-in PDF is used again.");
    await refresh();
  }

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">Resume PDF</h2>
      {info === undefined ? (
        <p className="mt-3 text-muted">Loading…</p>
      ) : info ? (
        <p className="mt-3">
          Uploaded: <strong>{info.name}</strong> ({Math.round(info.size / 1024)} KB){info.at ? `, ${fmt(info.at)}` : ""}
        </p>
      ) : (
        <p className="mt-3 text-muted">Nothing uploaded yet. The site uses the PDF that is built into it.</p>
      )}
      <label className="btn btn-solid mt-6 inline-flex cursor-pointer">
        Choose a PDF to upload
        <input type="file" accept="application/pdf" onChange={(e) => void upload(e)} className="hidden" />
      </label>
      {info && (
        <button type="button" onClick={() => void remove()} className="btn btn-ghost ml-3">Remove uploaded file</button>
      )}
      <p aria-live="polite" className="mt-4 text-[0.95rem] text-muted">{note}</p>
      <p className="mt-2 text-[0.9rem] text-muted">Maximum size 600 KB.</p>
    </div>
  );
}

/* ---------- Stats ---------- */

type View = { path: string; at: Date };

function Stats() {
  const [views, setViews] = useState<View[] | null>(null);
  useEffect(() => {
    (async () => {
      const snap = await getDocs(query(collection(adminDb(), "views"), orderBy("createdAt", "desc"), limit(5000)));
      const out: View[] = [];
      for (const d of snap.docs) {
        const x = d.data() as { path?: string; createdAt?: { toDate(): Date } };
        const at = x.createdAt?.toDate?.();
        if (at) out.push({ path: String(x.path ?? "/"), at });
      }
      setViews(out);
    })();
  }, []);

  if (!views) return <p className="text-muted">Loading…</p>;
  if (!views.length) return <p className="text-muted">No visits recorded yet. Visits to the live site show up here.</p>;

  const now = Date.now();
  const within = (days: number) => views.filter((v) => now - v.at.getTime() < days * 86400000).length;
  const byPath = new Map<string, number>();
  for (const v of views) byPath.set(v.path, (byPath.get(v.path) ?? 0) + 1);
  const top = [...byPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  const days: { key: string; n: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    days.push({ key: d.toLocaleDateString("en-CA"), n: 0 });
  }
  for (const v of views) {
    const k = v.at.toLocaleDateString("en-CA");
    const day = days.find((d) => d.key === k);
    if (day) day.n++;
  }
  const max = Math.max(1, ...days.map((d) => d.n));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Last 7 days", within(7)],
          ["Last 30 days", within(30)],
          ["Counted in total", views.length],
        ].map(([label, n]) => (
          <div key={String(label)} className="glass rounded-3xl p-6">
            <p className="display text-4xl font-semibold"><span className="grad">{n}</span></p>
            <p className="mt-1 text-muted">{label} page views</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl font-semibold">Last 14 days</h2>
        <div className="mt-6 flex h-40 items-end gap-1.5" role="img" aria-label="Page views per day for the last 14 days">
          {days.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${d.key}: ${d.n}`}>
              <span className="text-[0.7rem] text-muted">{d.n || ""}</span>
              <span className="w-full rounded-t-md bg-violet/70" style={{ height: `${(d.n / max) * 100}%`, minHeight: d.n ? 4 : 1 }} />
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl font-semibold">Most viewed pages</h2>
        <ul className="mt-4 divide-y divide-line/10">
          {top.map(([path, n]) => (
            <li key={path} className="flex justify-between gap-4 py-2"><span>{path}</span><span className="text-muted">{n}</span></li>
          ))}
        </ul>
        <p className="mt-4 text-[0.85rem] text-muted">Based on the latest 5,000 visits. Each page is counted once per visit.</p>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */

type Tab = "overview" | "messages" | "content" | "projects" | "testimonial" | "resume" | "stats" | "focus" | "planner" | "jobs" | "calendar" | "notes";

const SITE_TABS: [Tab, string][] = [
  ["overview", "Overview"],
  ["messages", "Messages"],
  ["content", "Site text"],
  ["projects", "Projects"],
  ["testimonial", "Testimonial"],
  ["resume", "Resume"],
  ["stats", "Stats"],
];
const WORK_TABS: [Tab, string][] = [
  ["focus", "Daily focus"],
  ["planner", "2027 planner"],
  ["jobs", "Job tracker"],
  ["calendar", "Content calendar"],
  ["notes", "My works"],
];

function Background() {
  return (
    <div className="adm-bg" aria-hidden="true">
      <div className="adm-blob b1" />
      <div className="adm-blob b2" />
      <div className="adm-blob b3" />
      <div className="adm-grid" />
    </div>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadMessages().then(setMessages).catch(() => {
      setMessages([]);
      setError("Couldn't load messages. Check that the Firestore rules are published.");
    });
  }, []);

  const unread = messages?.filter((m) => !m.read).length ?? 0;
  const titles = Object.fromEntries([...SITE_TABS, ...WORK_TABS]) as Record<Tab, string>;

  function NavGroup({ label, tabs }: { label: string; tabs: [Tab, string][] }) {
    return (
      <div className="flex gap-1 lg:block lg:space-y-1">
        <p className="hidden px-4 pb-1 pt-4 text-[0.85rem] text-muted lg:block">{label}</p>
        {tabs.map(([key, name]) => (
          <button key={key} type="button" className="adm-nav-item lg:!w-full" aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}>
            {name}
            {key === "messages" && unread > 0 && <span className="adm-pulse ml-auto rounded-full bg-violet px-2 py-0.5 text-xs text-white">{unread}</span>}
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      <Background />
      <div className="adm-root relative z-10 mx-auto w-full max-w-[1800px] px-5 pb-24 pt-24 sm:px-8 lg:grid lg:h-[calc(100vh/1.14)] lg:grid-cols-[17rem_1fr] lg:gap-12 lg:overflow-hidden lg:px-12 lg:pb-8 lg:pt-8">
        <aside aria-label="Admin sections" data-lenis-prevent className="lg:flex lg:h-full lg:flex-col lg:overflow-hidden">
          <div className="glass rounded-3xl p-3 lg:my-auto lg:flex lg:max-h-full lg:flex-col">
            <p className="display shrink-0 px-4 py-3 text-2xl font-semibold"><span className="grad">Admin</span></p>
            <nav data-lenis-prevent className="adm-scroll -mx-1 flex gap-4 overflow-x-auto px-1 pb-1 lg:block lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overflow-x-hidden">
              <NavGroup label="Site" tabs={SITE_TABS} />
              <NavGroup label="Workspace" tabs={WORK_TABS} />
            </nav>
            <div className="mt-3 flex shrink-0 gap-2 whitespace-nowrap border-t border-line/10 p-2 pt-3">
              <a href="/" className="btn btn-ghost !px-4 !py-2 whitespace-nowrap">View site</a>
              <button type="button" className="btn btn-ghost !px-4 !py-2 whitespace-nowrap" onClick={() => void signOut(adminAuth())}>Sign out</button>
            </div>
          </div>
        </aside>

        <main data-lenis-prevent className="adm-scroll mt-8 min-w-0 lg:mt-0 lg:h-full lg:overflow-y-auto lg:pb-16 lg:pr-3">
          <h1 className="sr-only">{titles[tab]}</h1>
          {error && <p role="alert" className="mb-6 text-red-600 dark:text-red-400">{error}</p>}
          <div key={tab} className="adm-enter">
            {tab === "overview" && <Overview unread={unread} onGo={setTab} />}
            {tab === "messages" && <Messages items={messages} setItems={setMessages} />}
            {tab === "content" && <Content />}
            {tab === "projects" && <ProjectsTab />}
            {tab === "testimonial" && <TestimonialTab />}
            {tab === "resume" && <ResumeTab />}
            {tab === "stats" && <Stats />}
            {tab === "focus" && <Focus />}
            {tab === "planner" && <Planner />}
            {tab === "jobs" && <Jobs />}
            {tab === "calendar" && <ContentCalendar />}
            {tab === "notes" && <Notes />}
          </div>
        </main>
      </div>
    </>
  );
}

/* ---------- Entry ---------- */

export default function AdminApp() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => onAuthStateChanged(adminAuth(), setUser), []);

  if (user === undefined) return <Shell><p className="text-muted">Loading…</p></Shell>;
  if (!user) return <Shell><Login /></Shell>;
  if (user.uid !== ADMIN_UID) {
    return (
      <Shell>
        <div className="glass mx-auto max-w-md rounded-3xl p-8">
          <p className="font-display text-xl font-semibold">This account can&apos;t use the admin area.</p>
          <button type="button" className="btn btn-ghost mt-6" onClick={() => void signOut(adminAuth())}>Sign out</button>
        </div>
      </Shell>
    );
  }
  return <Dashboard />;
}
