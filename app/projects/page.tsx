import type { Metadata } from "next";
import { projects, projectTech, projectTypes } from "@/data/projects";
import { ProjectFilters } from "@/components/project-filters";
import { GitHubLink } from "@/components/github-link";
import { Section, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Data engineering and backend case studies: government document crawling platforms, incremental crawling pipelines, PDF extraction with OCR fallback, and PostgreSQL + OpenSearch search systems.",
  path: "/projects",
  keywords: ["web crawler project", "data pipeline project", "OCR pipeline"],
});

export default function ProjectsPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="container-page py-16 md:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Projects
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Systems I have designed, built and kept running
          </h1>
          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted">
            Each project is written up as an engineering case study — the
            problem, the architecture, the failure modes, the trade-offs, and
            what I would do differently. Filter by type or technology, or search.
          </p>
        </div>
      </div>

      <Section>
        <Reveal><ProjectFilters
          projects={projects}
          types={projectTypes}
          tech={projectTech}
        /></Reveal>
      </Section>

      <div className="border-t border-border bg-surface/40">
        <Section>
          <SectionHeading
            eyebrow="GitHub"
            title="Code and repositories"
          />
          <Reveal><GitHubLink /></Reveal>
        </Section>
      </div>
    </>
  );
}
