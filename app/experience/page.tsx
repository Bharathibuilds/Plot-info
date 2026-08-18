import type { Metadata } from "next";
import Link from "next/link";
import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { Badge, BulletList, ButtonLink, Prose, Section } from "@/components/ui";
import { RevealGroup } from "@/components/reveal";
import { profile } from "@/data/profile";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Experience",
  description:
    "Professional experience: Backend & Data Engineer at Asksolique.ai (FastAPI, Prefect, PostgreSQL, OpenSearch, RAG) and Junior Frontend Developer at Origa Technologies.",
  path: "/experience",
  keywords: ["Asksolique.ai", "Origa Technologies", "backend engineer Chennai"],
});

export default function ExperiencePage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="container-page py-16 md:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Experience
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Professional experience
          </h1>
          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted">
            Two roles, described by the work actually performed. The flagship
            role is written up as a case study rather than a bullet list.
          </p>
          <div className="mt-8">
            <ButtonLink href={profile.resumePath} variant="secondary" download>
              Download resume (PDF)
            </ButtonLink>
          </div>
        </div>
      </div>

      <Section>
        <RevealGroup className="max-w-3xl space-y-16" stagger={90}>
          {experience.map((job) => (
            <article key={job.company}>
              <header className="border-b border-border pb-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                  <h2 className="text-xl font-semibold tracking-tight text-fg">
                    {job.role}
                  </h2>
                  <p className="shrink-0 font-mono text-xs text-faint">
                    {job.start} — {job.end}
                  </p>
                </div>
                <p className="mt-1.5 text-[15px] text-accent">{job.company}</p>
                <p className="mt-0.5 font-mono text-xs text-faint">
                  {job.location}
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  {job.context}
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {job.tech.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </header>

              <div className="mt-8">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                  What I did
                </h3>
                <BulletList items={job.highlights} />
              </div>

              {job.caseStudy ? (
                <div className="mt-12 space-y-10 rounded-card border border-border bg-surface p-6 md:p-8">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                    Case study
                  </p>
                  {job.caseStudy.map((block) => (
                    <section key={block.heading}>
                      <h3 className="text-[17px] font-semibold tracking-tight text-fg">
                        {block.heading}
                      </h3>
                      <div className="mt-3">
                        <Prose paragraphs={block.body} />
                        {block.bullets ? (
                          <BulletList items={block.bullets} />
                        ) : null}
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}

              <RelatedProjects company={job.company} />
            </article>
          ))}
        </RevealGroup>
      </Section>
    </>
  );
}

function RelatedProjects({ company }: { company: string }) {
  const related = projects.filter((p) => p.organisation === company);
  if (related.length === 0) return null;

  return (
    <div className="mt-10">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
        Projects from this role
      </h3>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {related.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              className="group block h-full rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <span className="block text-[14px] font-medium text-fg transition-colors group-hover:text-accent">
                {p.name}
              </span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">
                {p.tagline}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
