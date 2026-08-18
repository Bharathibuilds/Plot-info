"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/types";
import { ProjectCard } from "./project-card";

/**
 * Client-side filtering over the full project list.
 *
 * The whole set is small enough to filter in memory, which keeps this instant
 * and avoids any network round trip or URL state machinery.
 */
export function ProjectFilters({
  projects,
  types,
  tech,
}: {
  projects: Project[];
  types: string[];
  tech: string[];
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string | null>(null);
  const [stack, setStack] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (type && p.type !== type) return false;
      if (stack && !p.tech.includes(stack)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, query, type, stack]);

  const hasFilters = Boolean(query || type || stack);

  function clear() {
    setQuery("");
    setType(null);
    setStack(null);
  }

  return (
    <div>
      <div className="flex flex-col gap-4">
        <label className="relative block">
          <span className="sr-only">Search projects</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, description or technology…"
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-fg outline-none transition-colors placeholder:text-faint focus:border-accent/50"
          />
        </label>

        <div className="flex flex-col gap-3">
          <FilterRow
            label="Type"
            options={types}
            active={type}
            onSelect={setType}
          />
          <FilterRow
            label="Tech"
            options={tech}
            active={stack}
            onSelect={setStack}
          />
        </div>
      </div>

      <div
        className="mt-6 flex items-center justify-between border-t border-border pt-5"
        aria-live="polite"
      >
        <p className="font-mono text-xs text-faint">
          {visible.length} {visible.length === 1 ? "project" : "projects"}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clear}
            className="text-xs text-muted transition-colors hover:text-fg"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-sm text-faint">
          No projects match those filters.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterRow({
  label,
  options,
  active,
  onSelect,
}: {
  label: string;
  options: string[];
  active: string | null;
  onSelect: (v: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
        {label}
      </span>
      {options.map((opt) => {
        const on = active === opt;
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(on ? null : opt)}
            className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              on
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-fg"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
