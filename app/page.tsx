import Link from "next/link";
import { profile, headlineMetrics } from "@/data/profile";
import { featuredProjects } from "@/data/projects";
import { articlesByDate } from "@/data/articles";
import { experience } from "@/data/experience";
import { skillGroups } from "@/data/skills";
import { ProjectCard } from "@/components/project-card";
import { CountUp } from "@/components/count-up";
import { RevealGroup } from "@/components/reveal";
import { NoteCard } from "@/components/note-card";
import {
  Badge,
  ButtonLink,
  ProficiencyBar,
  Section,
  SectionHeading,
} from "@/components/ui";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Metrics />
      <FeaturedWork />
      <Skills />
      <ExperienceStrip />
      <RecentNotes />
      <ContactCta />
    </>
  );
}

/* ------------------------------------------------------------------ Hero */

function Hero() {
  return (
    <div className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="grid-backdrop pointer-events-none absolute inset-0 opacity-[0.5]"
      />
      <div className="container-page relative py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="animate-rise">
            {profile.openToWork ? (
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] text-muted">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--ok)] opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[var(--ok)]" />
                </span>
                {profile.availability}
              </p>
            ) : null}

            <h1 className="text-4xl font-semibold tracking-tight text-fg md:text-6xl">
              {profile.name}
            </h1>

            <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-sm text-accent md:text-base">
              {profile.roles.map((role, i) => (
                <span key={role} className="inline-flex items-center gap-2.5">
                  {i > 0 ? (
                    <span aria-hidden="true" className="text-border-strong">
                      /
                    </span>
                  ) : null}
                  {role}
                </span>
              ))}
            </p>

            <p className="mt-6 max-w-2xl text-[16.5px] leading-[1.7] text-muted">
              {profile.tagline}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/projects">View projects</ButtonLink>
              <ButtonLink href={profile.resumePath} variant="secondary" download>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="size-4"
                >
                  <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
                Resume
              </ButtonLink>
              <ButtonLink href={profile.github} variant="secondary" external>
                GitHub
              </ButtonLink>
              <ButtonLink href={profile.linkedin} variant="secondary" external>
                LinkedIn
              </ButtonLink>
              <ButtonLink href="/contact" variant="ghost">
                Contact
              </ButtonLink>
            </div>
          </div>

          <PipelineCard />
        </div>
      </div>
    </div>
  );
}

/** Code-inspired visual: the shape of the work, as a annotated snippet. */
function PipelineCard() {
  const lines: Array<[string, string]> = [
    ["source", "income_tax · fema · sebi · customs"],
    ["fetch", "requests | selenium | scrapy"],
    ["extract", "pymupdf → ocr_fallback(tesseract)"],
    ["normalise", "taxonomy · dates · provenance"],
    ["store", "postgresql"],
    ["index", "opensearch (bm25 + vector)"],
  ];

  return (
    <div className="animate-rise hidden rounded-card border border-border bg-surface shadow-2xl shadow-black/20 lg:block">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="size-2.5 rounded-full bg-border-strong" />
        <span className="ml-2 font-mono text-[11px] text-faint">
          ingestion_pipeline.py
        </span>
      </div>
      <div className="p-5 font-mono text-[12.5px] leading-[2]">
        {lines.map(([stage, detail], i) => (
          <div key={stage} className="flex items-baseline gap-3">
            <span className="w-5 shrink-0 select-none text-right text-faint/50">
              {i + 1}
            </span>
            <span className="text-accent">{stage}</span>
            <span className="text-faint">=</span>
            <span className="truncate text-muted">{detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Metrics */

function Metrics() {
  return (
    <div className="border-b border-border bg-surface/40">
      <div className="container-page py-12">
        <RevealGroup className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" stagger={80}>
          {headlineMetrics.map((m) => (
            <div key={m.label}>
              <p className="font-mono text-3xl font-semibold tracking-tight text-fg">
                <CountUp value={m.value} />
              </p>
              <p className="mt-1.5 text-[13.5px] font-medium leading-snug text-muted">
                {m.label}
              </p>
              <p className="mt-1 text-[11.5px] leading-snug text-faint">
                {m.qualifier}
              </p>
            </div>
          ))}
        </RevealGroup>
        <p className="mt-8 border-t border-border pt-5 text-[12px] leading-relaxed text-faint">
          These are project-specific figures from the systems described on this
          site, not aggregate career totals. Each is attributed to the context it
          came from.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Featured work */

function FeaturedWork() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Selected work"
        title="Engineering case studies"
        description="Production-oriented data and backend systems, each written up with the problem, the architecture, the failure modes and the trade-offs."
        action={
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
          >
            All projects
            <span aria-hidden="true">→</span>
          </Link>
        }
      />
      <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featuredProjects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </RevealGroup>
    </Section>
  );
}

/* ---------------------------------------------------------------- Skills */

function Skills() {
  const shown = skillGroups.filter((g) =>
    [
      "Programming",
      "Web Scraping",
      "Databases",
      "Search & Retrieval",
      "Document Processing",
      "Workflow & Data",
    ].includes(g.name)
  );

  return (
    <div className="border-y border-border bg-surface/40">
      <Section>
        <SectionHeading
          eyebrow="Stack"
          title="Technologies, graded honestly"
          description="Nothing here is labelled expert. Levels reflect how much of each I have actually used in production-oriented work."
          action={
            <Link
              href="/about#skills"
              className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
            >
              Full skill list
              <span aria-hidden="true">→</span>
            </Link>
          }
        />
        <RevealGroup className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((group) => (
            <div key={group.name}>
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {group.name}
              </h3>
              <ul className="space-y-3">
                {group.skills.map((s) => (
                  <li key={s.name}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[13.5px] text-fg">{s.name}</span>
                      <span className="shrink-0 font-mono text-[10px] text-faint">
                        {s.level}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <ProficiencyBar level={s.level} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </RevealGroup>
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------ Experience */

function ExperienceStrip() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Experience"
        title="Where I have worked"
        action={
          <Link
            href="/experience"
            className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
          >
            Full experience
            <span aria-hidden="true">→</span>
          </Link>
        }
      />
      <RevealGroup className="space-y-4">
        {experience.map((job) => (
          <Link
            key={job.company}
            href="/experience"
            className="block rounded-card border border-border bg-surface p-6 transition-colors hover:border-border-strong hover:bg-surface-2"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-[15px] font-semibold text-fg">
                {job.role}{" "}
                <span className="font-normal text-muted">· {job.company}</span>
              </h3>
              <p className="shrink-0 font-mono text-xs text-faint">
                {job.start} — {job.end}
              </p>
            </div>
            <p className="mt-2.5 max-w-3xl text-[14px] leading-relaxed text-muted">
              {job.context}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {job.tech.slice(0, 8).map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
              {job.tech.length > 8 ? (
                <Badge tone="outline">+{job.tech.length - 8}</Badge>
              ) : null}
            </div>
          </Link>
        ))}
      </RevealGroup>
    </Section>
  );
}

/* ----------------------------------------------------------------- Notes */

function RecentNotes() {
  return (
    <div className="border-t border-border bg-surface/40">
      <Section>
        <SectionHeading
          eyebrow="Engineering Notes"
          title="Technical write-ups"
          description="Case-study notes on problems I have actually worked through. These are engineering write-ups, not academic publications."
          action={
            <Link
              href="/notes"
              className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
            >
              All notes
              <span aria-hidden="true">→</span>
            </Link>
          }
        />
        <RevealGroup>
          {articlesByDate.slice(0, 3).map((a) => (
            <NoteCard key={a.slug} article={a} />
          ))}
        </RevealGroup>
      </Section>
    </div>
  );
}

/* --------------------------------------------------------------- Contact */

function ContactCta() {
  return (
    <Section className="text-center">
      <h2 className="text-2xl font-semibold tracking-tight text-fg md:text-3xl">
        Looking for a data or backend engineer?
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
        I am open to Data Engineer, Backend Developer and Python roles. The
        fastest way to reach me is email.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href={`mailto:${profile.email}`} external>
          {profile.email}
        </ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          All contact details
        </ButtonLink>
      </div>
    </Section>
  );
}
