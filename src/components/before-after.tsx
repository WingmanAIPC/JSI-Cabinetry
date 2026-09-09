"use client";

import { useState } from "react";

export function BeforeAfter({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [pct, setPct] = useState(50);

  return (
    <div className="relative min-h-[52vh] overflow-hidden bg-stone md:min-h-[62vh]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={after}
        alt={afterLabel}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={before}
        alt={beforeLabel}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-ivory"
        style={{ left: `${pct}%` }}
      />
      <span className="absolute left-4 top-4 rounded-full bg-ivory/90 px-3 py-1 text-xs">
        {beforeLabel}
      </span>
      <span className="absolute right-4 top-4 rounded-full bg-navy px-3 py-1 text-xs text-ivory">
        {afterLabel}
      </span>
      <input
        type="range"
        min={2}
        max={98}
        value={pct}
        onChange={(event) => setPct(Number(event.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-x-6 bottom-5 h-1 cursor-ew-resize appearance-none bg-transparent"
      />
    </div>
  );
}
