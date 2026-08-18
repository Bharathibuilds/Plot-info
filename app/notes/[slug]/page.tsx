import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/data/articles";
import { getProject } from "@/data/projects";
import { Badge, BulletList, Prose } from "@/components/ui";
import { RevealGroup } from "@/components/reveal";
import { articleJsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Note not found" };

  return pageMetadata({
    title: article.title,
    description: article.abstract,
    path: `/notes/${article.slug}`,
    keywords: article.tech,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = article.relatedProjects
    .map((s) => getProject(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const formatted = new Date(`${article.date}T00:00:00Z`).toLocaleDateString(
    "en-GB",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd(article)),
        }}
      />

      <div className="border-b border-border">
        <div className="container-page py-14 md:py-18">
          <Link
            href="/notes"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-fg"
          >
            <span aria-hidden="true">←</span> All notes
          </Link>

          <h1 className="prose-measure mt-6 text-3xl font-semibold leading-tight tracking-tight text-fg md:text-4xl">
            {article.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-faint">
            <time dateTime={article.date}>{formatted}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readingMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>Engineering note</span>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {article.tech.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        </div>
      </div>

      <article className="container-page py-14 md:py-16">
        <RevealGroup className="prose-measure space-y-14" stagger={0}>
          {/* Abstract block, styled like a paper header without claiming to be one. */}
          <section className="rounded-card border border-border bg-surface p-6">
            <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              Abstract
            </p>
            <p className="text-[15px] leading-[1.75] text-muted">
              {article.abstract}
            </p>
          </section>

          <section>
            <SubHeading>Problem</SubHeading>
            <p className="mt-4 text-[15px] leading-[1.75] text-muted">
              {article.problem}
            </p>
          </section>

          <section>
            <SubHeading>Approach</SubHeading>
            <BulletList items={article.approach} />
          </section>

          {article.sections.map((s) => (
            <section key={s.heading}>
              <SubHeading>{s.heading}</SubHeading>
              <div className="mt-4">
                <Prose paragraphs={s.body} />
                {s.bullets ? <BulletList items={s.bullets} /> : null}
              </div>
            </section>
          ))}

          <section>
            <SubHeading>Key lessons</SubHeading>
            <ol className="mt-5 space-y-4">
              {article.lessons.map((l, i) => (
                <li key={i} className="flex gap-4">
                  <span className="mt-0.5 shrink-0 font-mono text-xs text-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] leading-relaxed text-muted">
                    {l}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {related.length > 0 ? (
            <section>
              <SubHeading>Related projects</SubHeading>
              <ul className="mt-5 space-y-3">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/projects/${p.slug}`}
                      className="group block rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-2"
                    >
                      <span className="block text-[14.5px] font-medium text-fg transition-colors group-hover:text-accent">
                        {p.name}
                      </span>
                      <span className="mt-1 block text-[13px] leading-relaxed text-muted">
                        {p.tagline}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </RevealGroup>
      </article>
    </>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-semibold tracking-tight text-fg">{children}</h2>
  );
}
