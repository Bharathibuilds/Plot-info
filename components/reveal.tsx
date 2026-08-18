"use client";

import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Fades content in as it scrolls into view.
 *
 * Three rules keep this from becoming the kind of effect that makes a site
 * feel slow:
 *
 *   1. The server renders content VISIBLE. Hiding happens in a layout effect
 *      before paint, so no-JS users and crawlers always get the content, and
 *      nothing ever flashes.
 *   2. It runs once per element and then disconnects.
 *   3. `prefers-reduced-motion` skips it entirely — no hide, no observer.
 *
 * The movement is deliberately small (10px) and quick (450ms). Anything more
 * and the reader is waiting on the page instead of reading it.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  const canAnimate = () =>
    typeof IntersectionObserver !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useIsomorphicLayoutEffect(() => {
    if (canAnimate()) setHidden(true);
  }, []);

  useEffect(() => {
    if (!hidden) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setHidden(false);
        observer.disconnect();
      },
      // Trigger slightly before the element is fully in view, so content is
      // settled by the time the reader's eye reaches it.
      { threshold: 0.08, rootMargin: "0px 0px -48px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hidden]);

  return (
    <div
      ref={ref}
      style={hidden ? undefined : { transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-[650ms] ease-out motion-reduce:transition-none ${
        hidden ? "translate-y-[22px] opacity-0" : "translate-y-0 opacity-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Reveals each direct child in turn, with a small stagger.
 *
 * Wrapping children means the parent's spacing utilities (space-y-*) still
 * apply, since the wrappers become the direct children.
 */
export function RevealGroup({
  children,
  className = "",
  stagger = 110,
  maxDelay = 550,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  maxDelay?: number;
}) {
  return (
    <div className={className}>
      {Children.toArray(children)
        .filter(Boolean)
        .map((child, i) => (
          <Reveal key={i} delay={Math.min(i * stagger, maxDelay)}>
            {child}
          </Reveal>
        ))}
    </div>
  );
}
