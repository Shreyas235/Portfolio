"use client";

import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { adminDb } from "@/lib/firebaseAdmin";
import { resetSiteContentCache } from "@/lib/siteContent";
import type { TestimonialDoc } from "@/lib/siteDoc";

const field =
  "mt-2 w-full rounded-2xl border border-line/20 bg-transparent px-4 py-3 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";

// A starting point to rewrite in the client's own words. It never goes live until you switch it on.
const DRAFT: Required<TestimonialDoc> = {
  enabled: false,
  quote: "Shreyas delivered a clean, responsive site on schedule and was easy to work with from start to finish.",
  name: "",
  role: "",
};

export default function TestimonialTab() {
  const [t, setT] = useState<Required<TestimonialDoc> | null>(null);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    getDoc(doc(adminDb(), "siteContent", "testimonial")).then((s) => {
      if (s.exists()) {
        const d = s.data() as TestimonialDoc;
        setT({ enabled: !!d.enabled, quote: d.quote ?? "", name: d.name ?? "", role: d.role ?? "" });
        setSaved(true);
      } else setT(DRAFT);
    });
  }, []);

  if (!t) return <p className="text-muted">Loading…</p>;
  const set = (patch: Partial<Required<TestimonialDoc>>) => setT({ ...t, ...patch });

  async function save(e: FormEvent) {
    e.preventDefault();
    if (t!.enabled && (!t!.quote.trim() || !t!.name.trim())) return setNote("To show it on the site, add the quote and the person's name.");
    setNote("Saving…");
    try {
      await setDoc(doc(adminDb(), "siteContent", "testimonial"), t!);
      resetSiteContentCache();
      setSaved(true);
      setNote(t!.enabled ? "Saved and live on the site." : "Saved. It is hidden from the site.");
    } catch {
      setNote("Couldn't save. Check that you are signed in and the rules are published.");
    }
  }

  return (
    <form onSubmit={save} className="glass max-w-3xl space-y-5 rounded-3xl p-6 sm:p-8">
      {!saved && (
        <p className="rounded-2xl border border-violet/40 bg-violet/10 p-4 text-[0.95rem]">
          This is a draft to rewrite. Only publish a quote a real client has given you, with their name.
        </p>
      )}
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={t.enabled} onChange={(e) => set({ enabled: e.target.checked })} className="h-5 w-5" />
        Show the testimonial on the site
      </label>
      <label className="block text-[0.95rem] text-muted">
        Quote
        <textarea value={t.quote} onChange={(e) => set({ quote: e.target.value })} rows={4} className={`${field} resize-y`} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-[0.95rem] text-muted">
          Name
          <input value={t.name} onChange={(e) => set({ name: e.target.value })} className={field} />
        </label>
        <label className="block text-[0.95rem] text-muted">
          Role and company
          <input value={t.role} onChange={(e) => set({ role: e.target.value })} placeholder="Owner, BK's Tech Solutions" className={field} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-solid">Save</button>
        <p aria-live="polite" className="text-[0.95rem] text-muted">{note}</p>
      </div>
    </form>
  );
}
