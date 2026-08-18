"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { projects } from "@/data/projects";
import { articles } from "@/data/articles";
import { profile } from "@/data/profile";

interface Command {
  id: string;
  label: string;
  group: "Pages" | "Projects" | "Engineering Notes" | "Actions";
  hint?: string;
  keywords: string;
  run: (router: ReturnType<typeof useRouter>) => void;
}

const PAGES: Array<{ label: string; href: string; hint: string }> = [
  { label: "Home", href: "/", hint: "Overview" },
  { label: "Projects", href: "/projects", hint: "Case studies" },
  { label: "Engineering Notes", href: "/notes", hint: "Technical writing" },
  { label: "Experience", href: "/experience", hint: "Roles and work" },
  { label: "About", href: "/about", hint: "Background" },
  { label: "Contact", href: "/contact", hint: "Get in touch" },
];

function buildCommands(): Command[] {
  const cmds: Command[] = [];

  for (const p of PAGES) {
    cmds.push({
      id: `page:${p.href}`,
      label: p.label,
      group: "Pages",
      hint: p.hint,
      keywords: `${p.label} ${p.hint}`.toLowerCase(),
      run: (r) => r.push(p.href),
    });
  }

  for (const p of projects) {
    cmds.push({
      id: `project:${p.slug}`,
      label: p.name,
      group: "Projects",
      hint: p.type,
      keywords: `${p.name} ${p.tagline} ${p.tech.join(" ")} ${p.type}`.toLowerCase(),
      run: (r) => r.push(`/projects/${p.slug}`),
    });
  }

  for (const a of articles) {
    cmds.push({
      id: `note:${a.slug}`,
      label: a.title,
      group: "Engineering Notes",
      hint: a.tech.slice(0, 2).join(" · "),
      keywords: `${a.title} ${a.abstract} ${a.tech.join(" ")}`.toLowerCase(),
      run: (r) => r.push(`/notes/${a.slug}`),
    });
  }

  cmds.push(
    {
      id: "action:resume",
      label: "Download resume (PDF)",
      group: "Actions",
      hint: "Opens in a new tab",
      keywords: "resume cv download pdf curriculum vitae",
      run: () => window.open(profile.resumePath, "_blank", "noopener"),
    },
    {
      id: "action:github",
      label: "Open GitHub profile",
      group: "Actions",
      hint: profile.githubUsername,
      keywords: "github repositories code source",
      run: () => window.open(profile.github, "_blank", "noopener"),
    },
    {
      id: "action:linkedin",
      label: "Open LinkedIn profile",
      group: "Actions",
      hint: "linkedin.com",
      keywords: "linkedin profile network connect",
      run: () => window.open(profile.linkedin, "_blank", "noopener"),
    },
    {
      id: "action:email",
      label: "Send an email",
      group: "Actions",
      hint: profile.email,
      keywords: `email contact mail ${profile.email}`,
      run: () => {
        window.location.href = `mailto:${profile.email}`;
      },
    },
    {
      id: "action:theme",
      label: "Toggle colour theme",
      group: "Actions",
      hint: "Dark / light",
      keywords: "theme dark light mode appearance colour color",
      run: () => {
        const el = document.documentElement;
        const next =
          el.getAttribute("data-theme") === "light" ? "dark" : "light";
        el.setAttribute("data-theme", next);
        try {
          localStorage.setItem("theme", next);
        } catch {
          /* storage unavailable — theme still applies for this view */
        }
      },
    }
  );

  return cmds;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const commands = useMemo(buildCommands, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    // Rank exact label matches above keyword matches so typing a project
    // name puts that project first rather than a note that mentions it.
    return commands
      .map((c) => {
        const label = c.label.toLowerCase();
        let score = -1;
        if (label.startsWith(q)) score = 0;
        else if (label.includes(q)) score = 1;
        else if (c.keywords.includes(q)) score = 2;
        return { c, score };
      })
      .filter((r) => r.score >= 0)
      .sort((a, b) => a.score - b.score)
      .map((r) => r.c);
  }, [commands, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  // Global shortcut: Cmd/Ctrl+K opens, "/" opens when not already typing.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (k === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    }
    function onOpenRequest() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpenRequest);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpenRequest);
    };
  }, [open]);

  // Focus the input and lock background scroll while open.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted row in view during keyboard navigation.
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) =>
        results.length ? (i - 1 + results.length) % results.length : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = results[active];
      if (cmd) {
        close();
        cmd.run(router);
      }
    }
  }

  if (!open) return null;

  // Group headings are emitted inline as the list is rendered.
  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="animate-rise relative w-full max-w-xl overflow-hidden rounded-xl border border-border-strong bg-surface shadow-2xl"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-4 shrink-0 text-faint"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, notes, skills…"
            aria-label="Search"
            aria-controls="command-results"
            aria-activedescendant={
              results[active] ? `cmd-${results[active].id}` : undefined
            }
            role="combobox"
            aria-expanded="true"
            className="w-full bg-transparent py-3.5 text-sm text-fg outline-none placeholder:text-faint"
          />
          <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-faint sm:block">
            ESC
          </kbd>
        </div>

        <div
          id="command-results"
          ref={listRef}
          role="listbox"
          aria-label="Results"
          className="max-h-[52vh] overflow-y-auto p-2"
        >
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-faint">
              No matches for “{query}”
            </p>
          ) : (
            results.map((cmd, i) => {
              const showGroup = cmd.group !== lastGroup;
              lastGroup = cmd.group;
              return (
                <div key={cmd.id}>
                  {showGroup ? (
                    <p className="px-3 pb-1.5 pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                      {cmd.group}
                    </p>
                  ) : null}
                  <button
                    id={`cmd-${cmd.id}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    type="button"
                    onMouseMove={() => setActive(i)}
                    onClick={() => {
                      close();
                      cmd.run(router);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      i === active
                        ? "bg-surface-2 text-fg"
                        : "text-muted hover:bg-surface-2"
                    }`}
                  >
                    <span className="truncate">{cmd.label}</span>
                    {cmd.hint ? (
                      <span className="shrink-0 font-mono text-[11px] text-faint">
                        {cmd.hint}
                      </span>
                    ) : null}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-border px-4 py-2 font-mono text-[10px] text-faint">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
