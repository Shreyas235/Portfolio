"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { projects } from "@/data/content";
import { adminDb } from "@/lib/firebaseAdmin";
import type { ProjectMedia } from "@/lib/siteDoc";

const field =
  "mt-2 w-full rounded-xl border border-line/20 bg-transparent px-3 py-2 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none";
const MAX_IMAGES = 4;
const MAX_RESULTS = 6;
const MAX_TOTAL = 900_000; // a Firestore document holds up to 1 MB

/** Shrinks a screenshot in the browser so a few of them fit in one document. */
async function compress(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / bmp.width);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  let q = 0.78;
  let out = c.toDataURL("image/jpeg", q);
  while (out.length > 200_000 && q > 0.4) {
    q -= 0.08;
    out = c.toDataURL("image/jpeg", q);
  }
  return out;
}

const size = (m: Required<ProjectMedia>) => JSON.stringify(m).length;

export default function ProjectsTab() {
  const withCase = projects.filter((p) => p.caseStudy);
  const [slug, setSlug] = useState(withCase[0]?.slug ?? "");
  const [media, setMedia] = useState<Required<ProjectMedia> | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    let on = true;
    setMedia(null);
    setNote("");
    getDoc(doc(adminDb(), "siteContent", `media-${slug}`)).then((s) => {
      if (!on) return;
      const d = (s.data() ?? {}) as ProjectMedia;
      setMedia({ images: d.images ?? [], results: d.results ?? [] });
    });
    return () => {
      on = false;
    };
  }, [slug]);

  if (!media) return <p className="text-muted">Loading…</p>;
  const m = media;

  async function addImages(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    if (m.images.length + files.length > MAX_IMAGES) return setNote(`A project can have up to ${MAX_IMAGES} screenshots.`);
    setNote("Compressing…");
    try {
      const added = await Promise.all(files.map(async (f) => ({ src: await compress(f), alt: "" })));
      setMedia({ ...m, images: [...m.images, ...added] });
      setNote("Add a short description for each screenshot, then click Save.");
    } catch {
      setNote("That file could not be read as an image.");
    }
  }

  async function save() {
    if (m.images.some((i) => !i.alt.trim())) return setNote("Each screenshot needs a short description (for screen readers and search).");
    if (size(m) > MAX_TOTAL) return setNote("The screenshots are too large together. Remove one or use smaller images.");
    setNote("Saving…");
    try {
      const clean = { images: m.images, results: m.results.filter((r) => r.label.trim() && r.value.trim()) };
      if (!clean.images.length && !clean.results.length) await deleteDoc(doc(adminDb(), "siteContent", `media-${slug}`));
      else await setDoc(doc(adminDb(), "siteContent", `media-${slug}`), clean);
      setMedia({ ...m, results: clean.results });
      setNote("Saved. Reload the case study page to see it.");
    } catch {
      setNote("Couldn't save. Check that the Firestore rules are published.");
    }
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Project" className="flex flex-wrap gap-2">
        {withCase.map((p) => (
          <button
            key={p.slug} type="button" role="tab" aria-selected={p.slug === slug} onClick={() => setSlug(p.slug)}
            className={`rounded-full border px-4 py-2 text-[0.95rem] transition-colors ${p.slug === slug ? "border-violet bg-violet/15" : "border-line/20 text-muted hover:text-ink"}`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <section className="glass rounded-3xl p-6 sm:p-8" aria-label="Screenshots">
        <h2 className="font-display text-xl font-semibold">Screenshots</h2>
        <p className="mt-1 text-[0.9rem] text-muted">Up to {MAX_IMAGES}. They are shrunk automatically.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {m.images.map((img, i) => (
            <div key={i} className="adm-enter rounded-2xl border border-line/15 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt || "New screenshot"} className="w-full rounded-xl" />
              <input
                value={img.alt} placeholder="What does this screenshot show?" aria-label="Screenshot description" className={field}
                onChange={(e) => setMedia({ ...m, images: m.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)) })}
              />
              <button type="button" className="mt-2 text-[0.9rem] text-muted hover:text-ink" onClick={() => setMedia({ ...m, images: m.images.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          ))}
        </div>
        {m.images.length < MAX_IMAGES && (
          <label className="btn btn-ghost mt-5 inline-flex cursor-pointer">
            Add screenshots
            <input type="file" accept="image/*" multiple onChange={(e) => void addImages(e)} className="hidden" />
          </label>
        )}
      </section>

      <section className="glass rounded-3xl p-6 sm:p-8" aria-label="Results">
        <h2 className="font-display text-xl font-semibold">Results</h2>
        <p className="mt-1 text-[0.9rem] text-muted">Only real numbers you can stand behind, like &ldquo;12&rdquo; and &ldquo;modules shipped&rdquo;.</p>
        <div className="mt-5 space-y-3">
          {m.results.map((r, i) => (
            <div key={i} className="flex flex-wrap gap-3">
              <input value={r.value} placeholder="Number or short value" aria-label="Result value" className={`${field} !mt-0 w-40`}
                onChange={(e) => setMedia({ ...m, results: m.results.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
              <input value={r.label} placeholder="What it measures" aria-label="Result label" className={`${field} !mt-0 flex-1`}
                onChange={(e) => setMedia({ ...m, results: m.results.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              <button type="button" className="px-2 text-muted hover:text-ink" aria-label="Remove result" onClick={() => setMedia({ ...m, results: m.results.filter((_, j) => j !== i) })}>×</button>
            </div>
          ))}
        </div>
        {m.results.length < MAX_RESULTS && (
          <button type="button" className="btn btn-ghost mt-5" onClick={() => setMedia({ ...m, results: [...m.results, { label: "", value: "" }] })}>Add a result</button>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="btn btn-solid" onClick={() => void save()}>Save project</button>
        <p aria-live="polite" className="text-[0.95rem] text-muted">{note}</p>
      </div>
    </div>
  );
}
