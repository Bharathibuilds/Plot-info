import Link from "next/link";
import type { Project } from "@/lib/types";
import { Badge, LanguageDot } from "./ui";

/** GitHub-repository-inspired card. Whole card is one link target. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col rounded-card border border-border bg-surface p-5 transition-colors duration-200 hover:border-border-strong hover:bg-surface-2"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-semibold leading-snug text-accent">
          {project.name}
        </h3>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="mt-0.5 size-4 shrink-0 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
        >
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </div>

      <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
        {project.tagline}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tech.slice(0, 5).map((t) => (
          <Badge key={t}>{t}</Badge>
        ))}
        {project.tech.length > 5 ? (
          <Badge tone="outline">+{project.tech.length - 5}</Badge>
        ) : null}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs text-faint">
        <LanguageDot language={project.primaryLanguage} />
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              project.status.startsWith("Production")
                ? "bg-[var(--ok)]"
                : "bg-faint"
            }`}
          />
          {project.status}
        </span>
        <span>{project.complexity}</span>
      </div>

      {project.scaleIndicator ? (
        <p className="mt-3 border-t border-border pt-3 font-mono text-[11px] text-faint">
          {project.scaleIndicator}
        </p>
      ) : null}
    </Link>
  );
}
