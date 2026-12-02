import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import PageFooter from "@/components/PageFooter";
import { formatNoteDate, publishedNotes, readingTime, type NoteBlock } from "@/data/notes";

export const dynamicParams = false;

export function generateStaticParams() {
  // Static export needs at least one param; a placeholder keeps the build working while every note is a draft
  const params = publishedNotes.map((n) => ({ slug: n.slug }));
  return params.length ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const n = publishedNotes.find((x) => x.slug === slug);
  if (!n) return {};
  return { title: `${n.title} · Shreyas Kowndinya R`, description: n.summary };
}

/** Turns `backticks` in a paragraph into inline code */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} className="rounded-md bg-line/10 px-1.5 py-0.5 font-mono text-[0.88em] text-ink">{part.slice(1, -1)}</code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Block({ block }: { block: NoteBlock }) {
  switch (block.type) {
    case "h":
      return <h2 className="display !mt-16 text-3xl font-semibold sm:text-4xl"><span className="grad">{block.text}</span></h2>;
    case "p":
      return <p className="text-lg leading-relaxed text-muted sm:text-xl"><Inline text={block.text} /></p>;
    case "list":
      return (
        <ul className="space-y-3">
          {block.items.map((it) => (
            <li key={it} className="flex gap-3 text-lg leading-relaxed text-muted">
              <span className="mt-[0.75em] h-1 w-3 shrink-0 bg-violet" />
              <span><Inline text={it} /></span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <div className="overflow-hidden rounded-2xl border border-line/15 bg-[#0E0F22] text-[#EEF0FF]">
          {block.lang && <p className="border-b border-white/10 px-5 py-2 text-[0.8rem] uppercase tracking-wider text-white/50">{block.lang}</p>}
          <pre className="overflow-x-auto p-5 text-[0.9rem] leading-relaxed" data-lenis-prevent>
            <code className="font-mono">{block.code}</code>
          </pre>
        </div>
      );
  }
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = publishedNotes.findIndex((x) => x.slug === slug);
  const note = publishedNotes[index];
  if (!note) notFound();
  const next = publishedNotes[index + 1];

  return (
    <>
      <Cursor />
      <Nav />
      <main className="relative z-10 pt-28 sm:pt-36">
        <article className="wrap">
          <Link href="/notes" className="inline-flex items-center gap-2 text-[0.95rem] text-muted transition-colors hover:text-violet">
            <span aria-hidden="true">←</span> All notes
          </Link>
          <header className="mt-10 max-w-4xl">
            <p className="text-[0.95rem] text-muted">
              <time dateTime={note.date}>{formatNoteDate(note.date)}</time>
              <span aria-hidden="true"> · </span>
              {readingTime(note)} min read
              {note.draft && <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">Draft, only visible in dev</span>}
            </p>
            <h1 className="display mt-4 text-4xl font-semibold sm:text-6xl"><span className="grad">{note.title}</span></h1>
            <p className="mt-6 text-xl leading-relaxed text-muted">{note.summary}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {note.tags.map((t) => (
                <li key={t} className="glass rounded-full px-3 py-0.5 text-[0.85rem] text-muted">{t}</li>
              ))}
            </ul>
          </header>

          <div className="mt-16 max-w-3xl space-y-6 border-t border-line/15 pt-12">
            {note.blocks.map((b, i) => <Block key={i} block={b} />)}
          </div>

          {next && (
            <nav aria-label="Next note" className="mt-24 max-w-3xl border-t border-line/15 pt-10">
              <p className="text-muted">Next note</p>
              <Link href={`/notes/${next.slug}`} className="display grad mt-3 block text-3xl font-semibold hover:opacity-80 sm:text-4xl">
                {next.title}
              </Link>
            </nav>
          )}
        </article>
      </main>
      <PageFooter />
    </>
  );
}
