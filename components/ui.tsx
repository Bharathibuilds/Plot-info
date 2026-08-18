import Link from "next/link";
import type { ReactNode } from "react";
import type { Proficiency } from "@/lib/types";

/* -------------------------------------------------------------------------
   Small shared primitives. Kept in one file because they are each a few
   lines and always used together.
------------------------------------------------------------------------- */

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`container-page py-16 md:py-24 ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2.5 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-2xl font-semibold tracking-tight text-fg md:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "default",
  className = "",
}: {
  children: ReactNode;
  tone?: "default" | "accent" | "ok" | "outline";
  className?: string;
}) {
  const tones = {
    default: "bg-surface-2 text-muted border-border",
    accent: "bg-accent-soft text-accent border-accent/25",
    ok: "bg-surface-2 text-[var(--ok)] border-border",
    outline: "bg-transparent text-faint border-border",
  } as const;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] leading-5 ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Language dot in the style of a GitHub repository card. */
export function LanguageDot({ language }: { language: string }) {
  const colours: Record<string, string> = {
    Python: "#3572A5",
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    C: "#555555",
    HTML: "#e34c26",
  };
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span
        aria-hidden="true"
        className="size-2.5 rounded-full ring-1 ring-inset ring-black/20"
        style={{ background: colours[language] ?? "#8b949e" }}
      />
      {language}
    </span>
  );
}

type ButtonProps = {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  external?: boolean;
  download?: boolean;
  className?: string;
  ariaLabel?: string;
};

export function ButtonLink({
  children,
  href,
  variant = "primary",
  external = false,
  download = false,
  className = "",
  ariaLabel,
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-150";
  const variants = {
    primary: "bg-accent text-accent-fg hover:opacity-90",
    secondary:
      "border border-border bg-surface text-fg hover:border-border-strong hover:bg-surface-2",
    ghost: "text-muted hover:text-fg",
  } as const;

  const cls = `${base} ${variants[variant]} ${className}`;

  if (external || download) {
    return (
      <a
        href={href}
        aria-label={ariaLabel}
        className={cls}
        {...(download ? { download: "" } : {})}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} aria-label={ariaLabel} className={cls}>
      {children}
    </Link>
  );
}

/** Card surface used across project, note and repo listings. */
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-border bg-surface transition-colors duration-200 ${className}`}
    >
      {children}
    </div>
  );
}

const PROFICIENCY_STYLES: Record<Proficiency, { label: string; bar: string }> = {
  strong: { label: "Strong practical experience", bar: "w-full bg-accent" },
  working: { label: "Working experience", bar: "w-2/3 bg-accent/60" },
  familiar: { label: "Familiar", bar: "w-1/3 bg-border-strong" },
};

export function ProficiencyBar({ level }: { level: Proficiency }) {
  const s = PROFICIENCY_STYLES[level];
  return (
    <span
      className="block h-1 w-full overflow-hidden rounded-full bg-surface-2"
      role="img"
      aria-label={s.label}
    >
      <span className={`block h-full rounded-full ${s.bar}`} />
    </span>
  );
}

/** Prose block used by project and note bodies. */
export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-4">
      {paragraphs.map((p, i) => (
        <p key={i} className="text-[15px] leading-[1.75] text-muted">
          {p}
        </p>
      ))}
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-muted">
          <span
            aria-hidden="true"
            className="mt-2.5 size-1 shrink-0 rounded-full bg-accent"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
