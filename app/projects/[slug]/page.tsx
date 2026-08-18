import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/projects";
import { getArticle } from "@/data/articles";
import { FlowDiagram } from "@/components/flow-diagram";
import { OcrDemo } from "@/components/ocr-demo";
import { CountUp } from "@/components/count-up";
import { RevealGroup } from "@/components/reveal";
import {
  Badge,
  BulletList,
  ButtonLink,
  LanguageDot,
  Prose,
} from "@/components/ui";
import { pageMetadata, projectJsonLd } from "@/lib/seo";
import type { ContentBlock } from "@/lib/types";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };

  return pageMetadata({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}`,
    keywords: project.tech,
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const related = project.relatedArticles
    .map((s) => getArticle(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd(project)),
        }}
      />

      {/* ------------------------------------------------------------ Hero */}
      <div className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="grid-backdrop pointer-events-none absolute inset-0 opacity-40"
        />
        <div className="container-page relative py-14 md:py-20">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-fg"
          >
            <span aria-hidden="true">←</span> All projects
          </Link>

          <h1 className="mt-6 max-w-4xl text-3xl font-semibold tracking-tight text-fg md:text-[2.6rem] md:leading-[1.15]">
            {project.name}
          </h1>

          <p className="mt-5 max-w-3xl text-[16px] leading-relaxed text-muted">
            {project.summary}
          </p>

          <dl className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs">
            <div className="flex items-center gap-2">
              <dt className="sr-only">Primary language</dt>
              <dd>
                <LanguageDot language={project.primaryLanguage} />
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-faint">Type</dt>
              <dd className="text-muted">{project.type}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-faint">Complexity</dt>
              <dd className="text-muted">{project.complexity}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-faint">Status</dt>
              <dd className="text-muted">{project.status}</dd>
            </div>
            {project.period ? (
              <div className="flex items-center gap-2">
                <dt className="text-faint">Period</dt>
                <dd className="text-muted">{project.period}</dd>
              </div>
            ) : null}
            {project.organisation ? (
              <div className="flex items-center gap-2">
                <dt className="text-faint">Context</dt>
                <dd className="text-muted">{project.organisation}</dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {project.tech.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        </div>
      </div>

      <article className="container-page py-14 md:py-20">
        <RevealGroup className="max-w-3xl space-y-16" stagger={0}>
          <Block block={project.problem} />
          <Block block={project.systemOverview} />

          {project.diagrams.length > 0 ? (
            <section>
              <Heading>Architecture</Heading>
              {project.diagrams.map((d) => (
                <FlowDiagram key={d.title} diagram={d} />
              ))}
              {/* The quality gate is easier to show than to describe. */}
              {project.slug === "pdf-document-extraction-pipeline" ? (
                <OcrDemo />
              ) : null}
            </section>
          ) : null}

          <section>
            <Heading>Technology stack</Heading>
            <div className="mt-5 flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-[12px] text-muted"
                >
                  {t}
                </span>
              ))}
            </div>
          </section>

          <section>
            <Heading>Engineering challenges</Heading>
            <div className="mt-6 space-y-5">
              {project.challenges.map((c) => (
                <div
                  key={c.title}
                  className="rounded-card border border-border bg-surface p-6"
                >
                  <h3 className="text-[15px] font-semibold text-fg">
                    {c.title}
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                        Problem
                      </p>
                      <p className="text-[14.5px] leading-relaxed text-muted">
                        {c.problem}
                      </p>
                    </div>
                    <div>
                      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                        Approach
                      </p>
                      <p className="text-[14.5px] leading-relaxed text-muted">
                        {c.approach}
                      </p>
                    </div>
                  </div>
                  {c.tech && c.tech.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {c.tech.map((t) => (
                        <Badge key={t} tone="accent">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <Block block={project.implementation} />
          {project.dataFlow ? <Block block={project.dataFlow} /> : null}

          <section>
            <Heading>Scale</Heading>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {project.scale.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-card border border-border bg-surface p-5"
                >
                  <p className="font-mono text-2xl font-semibold text-fg">
                    <CountUp value={m.value} />
                  </p>
                  <p className="mt-1 text-[13.5px] font-medium text-muted">
                    {m.label}
                  </p>
                  {m.qualifier ? (
                    <p className="mt-1 text-[11.5px] leading-snug text-faint">
                      {m.qualifier}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            {project.scale.note ? (
              <p className="mt-5 border-l-2 border-border pl-4 text-[13px] leading-relaxed text-faint">
                {project.scale.note}
              </p>
            ) : null}
          </section>

          <Block block={project.reliability} />

          <section>
            <Heading>Results</Heading>
            <BulletList items={project.results} />
          </section>

          <section>
            <Heading>What I learned</Heading>
            <ol className="mt-5 space-y-4">
              {project.learned.map((l, i) => (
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

          <section>
            <Heading>Repository</Heading>
            {project.repoUrl ? (
              <div className="mt-5">
                <ButtonLink href={project.repoUrl} variant="secondary" external>
                  View on GitHub
                </ButtonLink>
              </div>
            ) : (
              <p className="mt-5 rounded-card border border-border bg-surface p-5 text-[14.5px] leading-relaxed text-muted">
                {project.repoNote}
              </p>
            )}
          </section>

          {related.length > 0 ? (
            <section>
              <Heading>Related engineering notes</Heading>
              <ul className="mt-5 space-y-3">
                {related.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/notes/${a.slug}`}
                      className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-2"
                    >
                      <span className="mt-1 font-mono text-[10px] text-faint">
                        NOTE
                      </span>
                      <span>
                        <span className="block text-[14.5px] font-medium text-fg transition-colors group-hover:text-accent">
                          {a.title}
                        </span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-muted">
                          {a.abstract}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </RevealGroup>
      </article>

      <ProjectNav slug={project.slug} />
    </>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-b border-border pb-3 text-xl font-semibold tracking-tight text-fg">
      {children}
    </h2>
  );
}

function Block({ block }: { block: ContentBlock }) {
  return (
    <section>
      <Heading>{block.heading}</Heading>
      <div className="mt-5">
        <Prose paragraphs={block.body} />
        {block.bullets ? <BulletList items={block.bullets} /> : null}
      </div>
    </section>
  );
}

/** Previous / next navigation across the project list. */
function ProjectNav({ slug }: { slug: string }) {
  const i = projects.findIndex((p) => p.slug === slug);
  const prev = i > 0 ? projects[i - 1] : null;
  const next = i < projects.length - 1 ? projects[i + 1] : null;
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Project navigation"
      className="border-t border-border bg-surface/40"
    >
      <div className="container-page grid gap-4 py-10 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/projects/${prev.slug}`}
            className="rounded-card border border-border bg-surface p-5 transition-colors hover:border-border-strong"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              ← Previous
            </span>
            <span className="mt-2 block text-[14.5px] font-medium text-fg">
              {prev.name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/projects/${next.slug}`}
            className="rounded-card border border-border bg-surface p-5 text-right transition-colors hover:border-border-strong"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              Next →
            </span>
            <span className="mt-2 block text-[14.5px] font-medium text-fg">
              {next.name}
            </span>
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
