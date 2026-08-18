import type { Metadata } from "next";
import Image from "next/image";
import { profile, education } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { PROFICIENCY_LABEL } from "@/lib/types";
import { TechGrid } from "@/components/tech-grid";
import { Reveal, RevealGroup } from "@/components/reveal";
import {
  ButtonLink,
  ProficiencyBar,
  Section,
  SectionHeading,
} from "@/components/ui";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Bharathi D — backend and data engineer in Chennai. Python, web scraping, data pipelines, document processing, PostgreSQL and OpenSearch.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="container-page py-16 md:py-20">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:gap-14">
            <div className="max-w-2xl">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
                About
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-fg md:text-4xl">
                {profile.name}
              </h1>
              <p className="mt-3 font-mono text-sm text-muted">
                {profile.title} · {profile.location}
              </p>
              <div className="mt-8 space-y-5">
                {profile.about.map((p, i) => (
                  <p key={i} className="text-[15.5px] leading-[1.8] text-muted">
                    {p}
                  </p>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href={profile.resumePath} download>
                  Download resume
                </ButtonLink>
                <ButtonLink href="/projects" variant="secondary">
                  View projects
                </ButtonLink>
              </div>
            </div>

            {profile.showPhoto ? (
              <div className="shrink-0">
                <Image
                  src={profile.photoPath}
                  alt={profile.photoAlt}
                  width={200}
                  height={200}
                  priority
                  className="size-32 rounded-xl border border-border object-cover object-top md:size-44"
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------- Tech grid */}
      <Section>
        <SectionHeading eyebrow="Stack" title="Day-to-day toolkit" />
        <Reveal><TechGrid /></Reveal>
      </Section>

      {/* ---------------------------------------------------------- Skills */}
      <Section id="skills" className="border-t border-border">
        <SectionHeading
          eyebrow="Technical skills"
          title="What I work with"
          description="Grouped by area and graded by how much I have genuinely used each. Nothing is labelled expert."
        />

        <div className="mb-10 flex flex-wrap gap-x-7 gap-y-2 rounded-card border border-border bg-surface px-5 py-4">
          {(
            Object.entries(PROFICIENCY_LABEL) as Array<
              [keyof typeof PROFICIENCY_LABEL, string]
            >
          ).map(([level, label]) => (
            <div key={level} className="flex items-center gap-2.5">
              <span className="w-10 shrink-0">
                <ProficiencyBar level={level} />
              </span>
              <span className="font-mono text-[11px] text-faint">{label}</span>
            </div>
          ))}
        </div>

        <RevealGroup className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3" stagger={60}>
          {skillGroups.map((group) => (
            <div key={group.name}>
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {group.name}
              </h3>
              <ul className="space-y-3.5">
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
                    {s.note ? (
                      <p className="mt-1.5 text-[11.5px] leading-snug text-faint">
                        {s.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </RevealGroup>
      </Section>

      {/* ------------------------------------------------------- Education */}
      <div className="border-t border-border bg-surface/40">
        <Section>
          <SectionHeading eyebrow="Education" title="Academic background" />
          <RevealGroup className="space-y-4" stagger={70}>
            {education.map((e) => (
              <div
                key={e.qualification}
                className="flex flex-col gap-1 rounded-card border border-border bg-surface p-5 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div>
                  <h3 className="text-[15px] font-medium text-fg">
                    {e.qualification}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-muted">
                    {e.institution}
                  </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="font-mono text-xs text-muted">{e.period}</p>
                  <p className="mt-1 font-mono text-xs text-faint">{e.result}</p>
                </div>
              </div>
            ))}
          </RevealGroup>
        </Section>
      </div>

    </>
  );
}
