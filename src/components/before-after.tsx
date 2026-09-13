"use client";

import { cn } from "@/lib/utils";

export type CompareFrame = {
  src: string;
  label: string;
};

export function BeforeAfter({
  frames,
  index,
  onIndexChange,
}: {
  frames: CompareFrame[];
  index: number;
  onIndexChange: (nextIndex: number) => void;
}) {
  if (frames.length === 0) return null;

  const currentIndex = ((index % frames.length) + frames.length) % frames.length;
  const current = frames[currentIndex];
  const isBefore = currentIndex === 0;

  return (
    <button
      type="button"
      onClick={() => onIndexChange((currentIndex + 1) % frames.length)}
      aria-label={`Click to switch view. Showing ${current.label}.`}
      className="relative block min-h-[52vh] w-full cursor-pointer appearance-none overflow-hidden border-0 bg-stone p-0 text-left font-sans select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/30 md:min-h-[62vh]"
    >
      {frames.map((frame, frameIndex) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${frame.src}-${frameIndex}`}
          src={frame.src}
          alt=""
          draggable={false}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[400ms] ease-in-out",
            frameIndex === currentIndex ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      <span
        className={cn(
          "pointer-events-none absolute left-4 top-4 rounded-full bg-ivory/90 px-3 py-1 text-xs transition-opacity duration-[400ms] ease-in-out",
          isBefore ? "opacity-100" : "opacity-0",
        )}
      >
        {frames[0].label}
      </span>
      {frames.slice(1).map((frame, frameIndex) => (
        <span
          key={`${frame.label}-${frameIndex}`}
          className={cn(
            "pointer-events-none absolute right-4 top-4 rounded-full bg-navy px-3 py-1 text-xs text-ivory transition-opacity duration-[400ms] ease-in-out",
            currentIndex === frameIndex + 1 ? "opacity-100" : "opacity-0",
          )}
        >
          {frame.label}
        </span>
      ))}
      <span className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
        <span className="rounded-full bg-ivory/90 px-3 py-1 text-[11px] font-medium tracking-wide text-navy/65">
          Click to Switch View
        </span>
      </span>
    </button>
  );
}
