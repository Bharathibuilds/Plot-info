import type { Metadata } from "next";
import { articlesByDate } from "@/data/articles";
import { NoteCard } from "@/components/note-card";
import { Section } from "@/components/ui";
import { RevealGroup } from "@/components/reveal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Engineering Notes",
  description:
    "Technical write-ups on incremental web crawling, OCR fallback architecture, PDF extraction, deduplication strategies, and PostgreSQL + OpenSearch document platforms.",
  path: "/notes",
  keywords: [
    "web crawling architecture",
    "OCR pipeline design",
    "data engineering writing",
  ],
});

export default function NotesPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="container-page py-16 md:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Engineering Notes
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Technical write-ups from work I have actually done
          </h1>
          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted">
            Notes on the engineering problems behind the projects on this site —
            how the systems were designed, where they broke, and what the
            trade-offs turned out to be.
          </p>
          <p className="mt-5 max-w-2xl rounded-lg border border-border bg-surface p-4 text-[13px] leading-relaxed text-faint">
            <strong className="font-medium text-muted">Note on framing:</strong>{" "}
            these are engineering case-study write-ups, not academic
            publications. There is no journal, no peer review and no DOI behind
            any of them — they are documentation of practical work.
          </p>
        </div>
      </div>

      <Section>
        <RevealGroup className="max-w-3xl" stagger={50}>
          {articlesByDate.map((a) => (
            <NoteCard key={a.slug} article={a} />
          ))}
        </RevealGroup>
      </Section>
    </>
  );
}
