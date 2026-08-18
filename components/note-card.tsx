import Link from "next/link";
import type { Article } from "@/lib/types";
import { Badge } from "./ui";

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/**
 * Scholar-style entry: title, abstract, technologies, date.
 * Deliberately never labelled as a paper or publication.
 */
export function NoteCard({ article }: { article: Article }) {
  return (
    <article className="group border-b border-border py-7 first:pt-0 last:border-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-faint">
        <time dateTime={article.date}>{formatDate(article.date)}</time>
        <span aria-hidden="true">·</span>
        <span>{article.readingMinutes} min read</span>
      </div>

      <h3 className="mt-2 text-[17px] font-semibold leading-snug">
        <Link
          href={`/notes/${article.slug}`}
          className="text-fg transition-colors hover:text-accent"
        >
          {article.title}
        </Link>
      </h3>

      <p className="mt-2.5 max-w-3xl text-[14.5px] leading-relaxed text-muted">
        {article.abstract}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {article.tech.map((t) => (
          <Badge key={t}>{t}</Badge>
        ))}
      </div>

      <Link
        href={`/notes/${article.slug}`}
        className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent"
      >
        Read note
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    </article>
  );
}
