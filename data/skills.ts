import type { SkillGroup } from "@/lib/types";

/**
 * Skills, graded honestly.
 *
 * "strong"   — used routinely to build and debug production-oriented work
 * "working"  — shipped real things with it, would need a ramp on advanced use
 * "familiar" — used it, understand the model, not claiming depth
 *
 * Nothing here is graded "expert". Recruiters discount that word anyway and
 * interviewers test it.
 */
export const skillGroups: SkillGroup[] = [
  {
    name: "Programming",
    skills: [
      { name: "Python", level: "strong", note: "Primary language" },
      { name: "JavaScript", level: "working" },
      { name: "C", level: "familiar", note: "Academic / embedded work" },
    ],
  },
  {
    name: "Backend",
    skills: [
      { name: "FastAPI", level: "strong", note: "50+ production endpoints" },
      { name: "Django", level: "strong" },
      { name: "REST API design", level: "strong" },
      { name: "Nginx", level: "working", note: "Reverse proxy, port routing" },
      { name: "GraphQL", level: "familiar" },
    ],
  },
  {
    name: "Web Scraping",
    skills: [
      { name: "Requests", level: "strong" },
      { name: "BeautifulSoup", level: "strong" },
      { name: "Selenium", level: "strong", note: "JS-rendered sources" },
      { name: "Scrapy", level: "working" },
    ],
  },
  {
    name: "Databases",
    skills: [
      { name: "PostgreSQL", level: "strong", note: "System of record, dedup constraints" },
      { name: "pgAdmin", level: "working" },
    ],
  },
  {
    name: "Search & Retrieval",
    skills: [
      { name: "OpenSearch", level: "strong", note: "200,000+ documents indexed" },
      { name: "Hybrid search (BM25 + vector)", level: "working" },
      { name: "RAG pipelines", level: "working" },
      { name: "Ollama (local LLM inference)", level: "working" },
    ],
  },
  {
    name: "Document Processing",
    skills: [
      { name: "PyMuPDF", level: "strong" },
      { name: "PyMuPDF4LLM", level: "working" },
      { name: "pdf2image", level: "working" },
      { name: "Tesseract OCR", level: "working" },
      { name: "pytesseract", level: "working" },
      { name: "Docling", level: "familiar" },
    ],
  },
  {
    name: "Workflow & Data",
    skills: [
      { name: "Prefect", level: "strong", note: "20+ production pipelines" },
      { name: "ETL / data pipelines", level: "strong" },
      { name: "Incremental crawling", level: "strong" },
      { name: "Pandas", level: "working" },
      { name: "Airflow", level: "familiar" },
    ],
  },
  {
    name: "Infrastructure",
    skills: [
      { name: "Linux", level: "working" },
      { name: "AWS (EC2, S3)", level: "working" },
      { name: "Vultr VPS", level: "working" },
      { name: "Docker", level: "working" },
    ],
  },
  {
    name: "Version Control",
    skills: [
      { name: "Git", level: "strong" },
      { name: "GitHub", level: "strong" },
    ],
  },
  {
    name: "Frontend",
    skills: [
      { name: "HTML", level: "strong" },
      { name: "CSS", level: "strong" },
      { name: "Bootstrap", level: "working" },
      { name: "jQuery", level: "working" },
    ],
  },
];

/** Flat, deduplicated tech list — powers project filters and the palette. */
export const allSkills = Array.from(
  new Set(skillGroups.flatMap((g) => g.skills.map((s) => s.name)))
).sort();
