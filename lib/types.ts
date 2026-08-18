/**
 * Content model for the portfolio.
 *
 * Everything a recruiter sees is driven by typed data in `data/`.
 * Adding a project or an engineering note is a matter of appending one
 * object here-shaped value — routing, filtering, the command palette,
 * the sitemap and JSON-LD all derive from it automatically.
 */

/** How well a technology is actually known. Deliberately not "expert". */
export type Proficiency = "strong" | "working" | "familiar";

export const PROFICIENCY_LABEL: Record<Proficiency, string> = {
  strong: "Strong practical experience",
  working: "Working experience",
  familiar: "Familiar",
};

export type ProjectType =
  | "Data Pipeline"
  | "Web Scraping"
  | "Backend / API"
  | "Search / Retrieval"
  | "Document Processing"
  | "Frontend"
  | "Embedded / IoT";

export type Complexity = "Foundational" | "Intermediate" | "Advanced";

export type ProjectStatus =
  | "Production"
  | "Production (prior role)"
  | "Completed"
  | "Academic";

/** A labelled block of prose rendered as a section on a project page. */
export interface ContentBlock {
  heading: string;
  body: string[];
  /** Optional bullet list rendered under the prose. */
  bullets?: string[];
}

/** A challenge/response pair — the core of an engineering case study. */
export interface Challenge {
  title: string;
  problem: string;
  approach: string;
  tech?: string[];
}

/** A single node in a flow diagram. */
export interface FlowNode {
  id: string;
  label: string;
  detail?: string;
  /**
   * Longer explanation revealed when the stage is selected in the diagram.
   * Optional — nodes without one simply are not selectable.
   */
  description?: string;
  /** Visual emphasis; `accent` marks the stage the project is really about. */
  tone?: "default" | "accent" | "muted";
}

/** A stage of a pipeline diagram: one or more nodes rendered side by side. */
export interface FlowStage {
  nodes: FlowNode[];
  /** Label on the arrow leading *into* this stage. */
  edgeLabel?: string;
}

export interface Diagram {
  title: string;
  caption?: string;
  stages: FlowStage[];
  /** Mermaid source, kept for portability (README, docs, slides). */
  mermaid?: string;
}

/** A single named, quantified fact. Never invented — see data/README.md. */
export interface Metric {
  value: string;
  label: string;
  /** Where the number comes from, so nothing reads as a career-wide claim. */
  qualifier?: string;
}

export interface Project {
  slug: string;
  name: string;
  /** One line, GitHub-repo style. */
  tagline: string;
  /** 2-3 sentences for the card and meta description. */
  summary: string;
  primaryLanguage: string;
  tech: string[];
  type: ProjectType;
  complexity: Complexity;
  status: ProjectStatus;
  /** Short scale indicator shown on the card, e.g. "200,000+ documents". */
  scaleIndicator?: string;
  period?: string;
  organisation?: string;
  featured: boolean;
  /** Repository URL, or null when the work is not publicly shareable. */
  repoUrl: string | null;
  /** Explains a null repoUrl honestly rather than hiding the field. */
  repoNote?: string;

  problem: ContentBlock;
  systemOverview: ContentBlock;
  diagrams: Diagram[];
  challenges: Challenge[];
  implementation: ContentBlock;
  dataFlow?: ContentBlock;
  scale: { metrics: Metric[]; note?: string };
  reliability: ContentBlock;
  results: string[];
  learned: string[];
  relatedArticles: string[];
}

export interface Article {
  slug: string;
  title: string;
  abstract: string;
  tech: string[];
  date: string;
  readingMinutes: number;
  problem: string;
  approach: string[];
  lessons: string[];
  /** Long-form body, rendered as sections on the note page. */
  sections: ContentBlock[];
  relatedProjects: string[];
}

export interface Experience {
  company: string;
  role: string;
  start: string;
  end: string;
  location: string;
  context: string;
  highlights: string[];
  tech: string[];
  /** Longer case-study prose, rendered for the flagship role only. */
  caseStudy?: ContentBlock[];
}

export interface SkillGroup {
  name: string;
  skills: { name: string; level: Proficiency; note?: string }[];
}
