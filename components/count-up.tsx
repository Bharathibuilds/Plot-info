"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Runs before paint on the client, falls back to useEffect during SSR so
 * React does not warn about useLayoutEffect on the server.
 */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Counts a numeric stat up when it scrolls into view.
 *
 * Deliberately restrained — one short ease, never repeating. Non-numeric
 * values ("2–3", "Multiple", "Daily") render as-is, and any prefix/suffix in
 * the source string is preserved.
 *
 * The server renders the final value, so no-JS and reduced-motion users see
 * the real number. The reset to zero happens in a layout effect, before the
 * browser paints, so the final value never visibly flashes first.
 */
export function CountUp({ value }: { value: string }) {
  // "200,000+" -> prefix "", digits 200000, suffix "+"
  const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const target = match ? Number(match[2].replace(/,/g, "")) : null;
  const prefix = match?.[1] ?? "";
  const suffix = match?.[3] ?? "";

  const [display, setDisplay] = useState<number | null>(target);
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  // Decide whether to animate, and zero the value, before first paint.
  useIsomorphicLayoutEffect(() => {
    if (target === null || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    setDisplay(0);
  }, [target]);

  useEffect(() => {
    if (target === null || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || done.current) return;
        done.current = true;
        observer.disconnect();

        const duration = 900;
        const start = performance.now();

        const frame = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          // easeOutExpo — quick start, gentle settle.
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setDisplay(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  if (target === null) return <span>{value}</span>;

  return (
    <span ref={ref}>
      {prefix}
      {/* en-US grouping so 200000 renders "200,000", matching the source data. */}
      {(display ?? target).toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
