"use client";

import { useEffect, useState } from "react";
import {
  Brush,
  DoorOpen,
  Hammer,
  PackageOpen,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const BEATS: { icon: LucideIcon; text: string }[] = [
  { icon: PackageOpen, text: "Unloading the cabinets..." },
  { icon: Hammer, text: "Installing your custom selection..." },
  { icon: DoorOpen, text: "Hanging the doors..." },
  { icon: Brush, text: "Cleaning up the mess..." },
  { icon: Wrench, text: "Tightening the last hinge..." },
  { icon: Sparkles, text: "Bringing your style to life..." },
];

export function VisualizerLoading({ doorCount }: { doorCount: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % BEATS.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, []);

  const beat = BEATS[index];
  const Icon = beat.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy/84 px-6 text-center text-ivory backdrop-blur-[5px]"
      role="status"
      aria-live="polite"
    >
      <div className="viz-cabinet" aria-hidden>
        <div className="viz-cabinet-case">
          <div className="viz-cabinet-interior" />
          <div className="viz-cabinet-door left">
            <span className="viz-cabinet-knob right-2" />
          </div>
          <div className="viz-cabinet-door right">
            <span className="viz-cabinet-knob left-2" />
          </div>
        </div>
      </div>

      <div key={index} className="viz-loading-copy mt-8 flex flex-col items-center">
        <span className="flex size-12 items-center justify-center rounded-full border border-ivory/20 bg-ivory/10 text-ivory">
          <Icon className="size-5" strokeWidth={1.6} />
        </span>
        <p className="mt-4 font-heading text-3xl [text-shadow:0_8px_28px_rgba(11,31,58,0.45)]">
          {beat.text}
        </p>
      </div>
      <p className="mt-3 text-sm text-ivory/75">
        {doorCount} door{doorCount === 1 ? "" : "s"} · about a minute
      </p>
    </div>
  );
}
