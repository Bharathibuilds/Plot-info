"use client";

import { useState } from "react";
import type { Diagram, FlowNode } from "@/lib/types";

/**
 * Interactive architecture diagram.
 *
 * Mermaid was the obvious choice, but rendering it client-side costs roughly
 * half a megabyte of JavaScript, which is a lot to pay for a few boxes and
 * arrows. This renders as semantic HTML, inherits the theme, reflows on
 * mobile and is readable by a screen reader, for a few hundred bytes of
 * state handling.
 *
 * Nodes carrying a `description` become buttons: selecting one dims the rest
 * and opens an explanation panel beneath the diagram. Nodes without one stay
 * inert, so the interaction never promises detail that is not there.
 *
 * The Mermaid source stays in the data and is shown in a disclosure below, so
 * it remains portable into a README, docs or slides.
 */
export function FlowDiagram({ diagram }: { diagram: Diagram }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allNodes = diagram.stages.flatMap((s) => s.nodes);
  const selected = allNodes.find((n) => n.id === selectedId) ?? null;
  const hasInteractive = allNodes.some((n) => n.description);

  function toggle(node: FlowNode) {
    if (!node.description) return;
    setSelectedId((cur) => (cur === node.id ? null : node.id));
  }

  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-card border border-border bg-surface p-6 md:p-8">
        <ol className="mx-auto flex w-full list-none flex-col items-center gap-0">
          {diagram.stages.map((stage, si) => (
            <li key={si} className="flex w-full flex-col items-center">
              {si > 0 ? (
                <div
                  className="flex flex-col items-center py-2"
                  aria-hidden="true"
                >
                  <span className="h-5 w-px bg-border-strong" />
                  <span className="-mt-1 text-[10px] leading-none text-border-strong">
                    ▼
                  </span>
                  {stage.edgeLabel ? (
                    <span className="mt-1 font-mono text-[10px] text-faint">
                      {stage.edgeLabel}
                    </span>
                  ) : null}
                </div>
              ) : null}

              {si > 0 && stage.edgeLabel ? (
                <span className="sr-only">then, {stage.edgeLabel}:</span>
              ) : null}

              <div className="flex w-full flex-wrap items-stretch justify-center gap-3">
                {stage.nodes.map((node) => {
                  const isSelected = node.id === selectedId;
                  const dimmed = selectedId !== null && !isSelected;
                  const interactive = Boolean(node.description);

                  const toneClass =
                    node.tone === "accent"
                      ? "border-accent/40 bg-accent-soft"
                      : node.tone === "muted"
                        ? "border-border bg-bg"
                        : "border-border bg-surface-2";

                  const stateClass = isSelected
                    ? "border-accent ring-1 ring-accent/40"
                    : dimmed
                      ? "opacity-40"
                      : "";

                  const hoverClass = interactive
                    ? "cursor-pointer hover:border-border-strong"
                    : "";

                  // Full width on phones so stages stack instead of forcing a
                  // horizontal scroll; fixed-ish width from `sm` upward.
                  const className = `w-full max-w-full sm:w-auto sm:min-w-[160px] sm:max-w-[240px] rounded-lg border px-4 py-3 text-center transition-[opacity,border-color,box-shadow] duration-200 ${toneClass} ${stateClass} ${hoverClass}`;

                  const inner = (
                    <>
                      <p className="text-[13px] font-medium leading-snug text-fg">
                        {node.label}
                      </p>
                      {node.detail ? (
                        <p className="mt-1 font-mono text-[10.5px] leading-snug text-faint">
                          {node.detail}
                        </p>
                      ) : null}
                    </>
                  );

                  if (!interactive) {
                    return (
                      <div key={node.id} className={className}>
                        {inner}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => toggle(node)}
                      aria-pressed={isSelected}
                      aria-label={`${node.label} — show detail`}
                      className={className}
                    >
                      {inner}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>

        {hasInteractive && selected ? (
          <div
            className="animate-rise mt-6 border-t border-border pt-5"
            aria-live="polite"
          >
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-[13.5px] font-semibold text-fg">
                {selected.label}
              </p>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close detail"
                className="shrink-0 font-mono text-[10px] text-faint transition-colors hover:text-muted"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
              {selected.description}
            </p>
          </div>
        ) : null}
      </div>

      <figcaption className="mt-3 text-[13px] leading-relaxed text-faint">
        <span className="font-medium text-muted">{diagram.title}.</span>{" "}
        {diagram.caption}
      </figcaption>

      {diagram.mermaid ? (
        <details className="group mt-3">
          <summary className="cursor-pointer list-none font-mono text-[11px] text-faint transition-colors hover:text-muted">
            <span className="inline-block transition-transform group-open:rotate-90">
              ▸
            </span>{" "}
            Mermaid source
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-lg border border-border bg-surface-2 p-4 font-mono text-[11.5px] leading-relaxed text-muted">
            <code>{diagram.mermaid}</code>
          </pre>
        </details>
      ) : null}
    </figure>
  );
}
