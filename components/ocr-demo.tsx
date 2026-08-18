"use client";

import { useState } from "react";

/**
 * Interactive walkthrough of the extraction quality gate.
 *
 * The viewer picks a document type and the path it takes lights up. It exists
 * because the single most important idea in this pipeline — that a scanned PDF
 * fails silently rather than loudly — is much easier to show than to describe.
 *
 * No real extraction runs here; this illustrates the decision logic.
 */

type DocKind = "text" | "scanned" | "mixed";

interface Scenario {
  label: string;
  fileName: string;
  blurb: string;
  /** Which pipeline steps are on this document's path. */
  path: string[];
  gateVerdict: string;
  gatePasses: boolean;
  outcome: string;
  outcomeTone: "ok" | "warn";
  naiveOutcome: string;
}

const SCENARIOS: Record<DocKind, Scenario> = {
  text: {
    label: "Text-layer PDF",
    fileName: "circular_2026_04.pdf",
    blurb:
      "Exported from a word processor. Carries a real text layer, so direct extraction reads it cleanly.",
    path: ["extract", "gate", "clean", "store"],
    gateVerdict: "Text volume matches page structure — sufficient.",
    gatePasses: true,
    outcome: "Extracted directly. No OCR needed, no character errors.",
    outcomeTone: "ok",
    naiveOutcome: "Also fine — this is the case naive extraction handles.",
  },
  scanned: {
    label: "Scanned PDF",
    fileName: "notification_1998_scan.pdf",
    blurb:
      "A photograph of a printed page wrapped in PDF packaging. Renders identically on screen and contains no text at all.",
    path: ["extract", "gate", "raster", "ocr", "clean", "store"],
    gateVerdict:
      "Full-page images, almost no characters — insufficient. Escalating.",
    gatePasses: false,
    outcome: "Recovered via OCR. Searchable, and flagged as OCR-derived.",
    outcomeTone: "ok",
    naiveOutcome:
      "Silently indexed as an empty record — present in the database, invisible in search.",
  },
  mixed: {
    label: "Mixed document",
    fileName: "order_with_annexure.pdf",
    blurb:
      "Digitally generated pages with a scanned annexure appended. Plenty of text overall, which is exactly what makes it dangerous.",
    path: ["extract", "gate", "raster", "ocr", "clean", "store"],
    gateVerdict:
      "Pages 1–6 sufficient, pages 7–9 are scans — escalating those pages only.",
    gatePasses: false,
    outcome: "Fully recovered because the gate judges per page, not per document.",
    outcomeTone: "ok",
    naiveOutcome:
      "A document-level check passes on the text-heavy pages and the annexure contributes nothing.",
  },
};

const STEPS = [
  { id: "extract", label: "PyMuPDF", detail: "direct extraction" },
  { id: "gate", label: "Quality gate", detail: "per page" },
  { id: "raster", label: "pdf2image", detail: "rasterise" },
  { id: "ocr", label: "Tesseract", detail: "OCR" },
  { id: "clean", label: "Clean", detail: "normalise" },
  { id: "store", label: "Store + index", detail: "Postgres → OpenSearch" },
];

export function OcrDemo() {
  const [kind, setKind] = useState<DocKind>("text");
  const s = SCENARIOS[kind];

  return (
    <div className="my-8 rounded-card border border-border bg-surface p-6 md:p-8">
      <h3 className="text-[15px] font-semibold text-fg">
        How a document moves through the gate
      </h3>

      {/* Scenario picker */}
      <div
        role="group"
        aria-label="Document type"
        className="mt-5 flex flex-wrap gap-2"
      >
        {(Object.keys(SCENARIOS) as DocKind[]).map((k) => {
          const on = k === kind;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={on}
              className={`rounded-lg border px-3 py-1.5 font-mono text-[11.5px] transition-colors ${
                on
                  ? "border-accent/50 bg-accent-soft text-accent"
                  : "border-border bg-surface-2 text-muted hover:border-border-strong hover:text-fg"
              }`}
            >
              {SCENARIOS[k].label}
            </button>
          );
        })}
      </div>

      {/* Input file */}
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-surface-2 p-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="mt-0.5 size-5 shrink-0 text-faint"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
        </svg>
        <div>
          <p className="font-mono text-[12px] text-fg">{s.fileName}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            {s.blurb}
          </p>
        </div>
      </div>

      {/* Pipeline path */}
      <ol className="mt-5 flex flex-col gap-0" aria-live="polite">
        {STEPS.map((step, i) => {
          const active = s.path.includes(step.id);
          const isGate = step.id === "gate";
          return (
            <li key={step.id} className="flex flex-col">
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={`ml-5 h-4 w-px transition-colors duration-300 ${
                    active ? "bg-accent/50" : "bg-border"
                  }`}
                />
              ) : null}
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-4 py-2.5 transition-all duration-300 ${
                  active
                    ? isGate && !s.gatePasses
                      ? "border-[var(--warn)]/45 bg-surface-2"
                      : "border-accent/40 bg-accent-soft"
                    : "border-border bg-surface-2 opacity-35"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-5 shrink-0 place-items-center rounded-full font-mono text-[9px] transition-colors ${
                    active
                      ? "bg-accent text-accent-fg"
                      : "bg-border text-faint"
                  }`}
                >
                  {active ? "✓" : "–"}
                </span>
                <span className="text-[13px] font-medium text-fg">
                  {step.label}
                </span>
                <span className="font-mono text-[10.5px] text-faint">
                  {step.detail}
                </span>
                {!active ? (
                  <span className="ml-auto font-mono text-[10px] text-faint">
                    skipped
                  </span>
                ) : null}
              </div>

              {isGate && active ? (
                <p
                  className={`ml-8 mt-2 border-l-2 pl-3 text-[12.5px] leading-relaxed ${
                    s.gatePasses
                      ? "border-accent/40 text-muted"
                      : "border-[var(--warn)]/50 text-muted"
                  }`}
                >
                  {s.gateVerdict}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* Outcome comparison */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-accent/30 bg-accent-soft p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
            With the gate
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-fg">{s.outcome}</p>
        </div>
        <div className="rounded-lg border border-border bg-surface-2 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            Without it
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {s.naiveOutcome}
          </p>
        </div>
      </div>
    </div>
  );
}
