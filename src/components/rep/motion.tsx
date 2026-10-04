"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { money } from "@/lib/rep/format";

const formatters = {
  money: (value: number) => money(value),
  integer: (value: number) => String(Math.round(value)),
  percent: (value: number) => `${Math.round(value)}%`,
};

const noop = () => () => {};

// A headline figure that counts up to its value on arrival. The server
// renders the final number, so it is correct without JavaScript, for screen
// readers, and for anyone who prefers reduced motion.
export function CountUp({
  value,
  format = "money",
  className,
}: {
  value: number;
  format?: keyof typeof formatters;
  className?: string;
}) {
  const node = useRef<HTMLSpanElement>(null);
  // True only while React is hydrating server HTML, false on a client-side mount.
  const hydrating = useSyncExternalStore(
    noop,
    () => false,
    () => true,
  );
  const mountedFromServer = useRef(hydrating);
  const text = formatters[format](value);

  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // If the page sat on screen for a while before scripts arrived, the number
    // has already been read. Restarting it from zero would only be noise.
    if (mountedFromServer.current && performance.now() > 1800) return;

    const render = formatters[format];
    const duration = 1100;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 4;
      element.textContent = render(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    element.textContent = render(0);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      element.textContent = render(value);
    };
  }, [value, format]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={node} aria-hidden className="tabular-nums">
        {text}
      </span>
    </span>
  );
}
