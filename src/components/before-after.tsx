"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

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
  const [showingAfter, setShowingAfter] = useState(true);

  return (
    <button
      type="button"
      onClick={() => setShowingAfter((current) => !current)}
      aria-pressed={showingAfter}
      aria-label={`Toggle between ${beforeLabel} and ${afterLabel}. Showing ${showingAfter ? afterLabel : beforeLabel}.`}
      className="relative block min-h-[52vh] w-full cursor-pointer appearance-none overflow-hidden border-0 bg-stone p-0 text-left font-sans select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/30 md:min-h-[62vh]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={before}
        alt=""
        draggable={false}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[400ms] ease-in-out",
          showingAfter ? "opacity-0" : "opacity-100",
        )}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={after}
        alt=""
        draggable={false}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[400ms] ease-in-out",
          showingAfter ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        className={cn(
          "pointer-events-none absolute left-4 top-4 rounded-full bg-ivory/90 px-3 py-1 text-xs transition-opacity duration-[400ms] ease-in-out",
          showingAfter ? "opacity-0" : "opacity-100",
        )}
      >
        {beforeLabel}
      </span>
      <span
        className={cn(
          "pointer-events-none absolute right-4 top-4 rounded-full bg-navy px-3 py-1 text-xs text-ivory transition-opacity duration-[400ms] ease-in-out",
          showingAfter ? "opacity-100" : "opacity-0",
        )}
      >
        {afterLabel}
      </span>
    </button>
  );
}
