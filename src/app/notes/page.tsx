import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import PageFooter from "@/components/PageFooter";
import { formatNoteDate, publishedNotes, readingTime } from "@/data/notes";

export const metadata: Metadata = {
  title: "Notes · Shreyas Kowndinya R",
  description: "Short write-ups on frontend development, design and the things I build.",
};

export default function NotesPage() {
  return (
    <>
      <Cursor />
      <Nav />
      <main className="relative z-10 pt-28 sm:pt-36">
        <div className="wrap">
          <p className="text-muted">Notes</p>
          <h1 className="display mt-3 text-[13vw] font-semibold sm:text-[8vw] lg:text-[7rem]">
            <span className="grad">Things I&apos;ve learned</span>
          </h1>
          <p className="mt-8 max-w-2xl text-xl text-muted">
            Short write-ups on how I build things: the techniques, the mistakes, and what I&apos;d do differently.
          </p>

          {publishedNotes.length === 0 ? (
            <p className="mt-20 text-lg text-muted">The first notes are on their way.</p>
          ) : (
            <ul className="mt-20 border-t border-line/15">
              {publishedNotes.map((n) => (
                <li key={n.slug} className="border-b border-line/15">
                  <Link href={`/notes/${n.slug}`} className="group grid gap-4 py-10 lg:grid-cols-[12rem_1fr_auto] lg:gap-10">
                    <p className="text-[0.95rem] text-muted">
                      <time dateTime={n.date}>{formatNoteDate(n.date)}</time>
                      <span aria-hidden="true"> · </span>
                      {readingTime(n)} min read
                      {n.draft && <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">Draft</span>}
                    </p>
                    <div>
                      <h2 className="font-display text-2xl font-semibold transition-opacity group-hover:opacity-80 sm:text-3xl"><span className="grad">{n.title}</span></h2>
                      <p className="mt-3 max-w-2xl text-muted">{n.summary}</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {n.tags.map((t) => (
                          <li key={t} className="glass rounded-full px-3 py-0.5 text-[0.85rem] text-muted">{t}</li>
                        ))}
                      </ul>
                    </div>
                    <span aria-hidden="true" className="hidden text-2xl text-muted transition-transform group-hover:translate-x-1 group-hover:text-violet lg:block">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <PageFooter />
    </>
  );
}
