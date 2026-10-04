"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { toneIcons, toneStyles } from "@/components/rep/ui";
import type { Alert } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

// The short list first. Everything past `initial` waits behind one tap, so a
// busy day doesn't turn the home screen into a wall.
export function AlertList({
  alerts,
  initial = 3,
  showRep = false,
}: {
  alerts: Alert[];
  initial?: number;
  showRep?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const hidden = alerts.length - initial;
  const visible = expanded ? alerts : alerts.slice(0, initial);

  return (
    <>
      <ul className="px-2 pt-2">
        {visible.map((alert, index) => {
          const Icon = toneIcons[alert.tone];
          return (
            <li
              key={alert.id}
              className={index >= initial ? "rep-rise" : undefined}
              style={{ "--i": index - initial } as React.CSSProperties}
            >
              <Link
                href={alert.href}
                className="rep-press group flex items-start gap-3 rounded-2xl px-3 py-3 hover:bg-navy/[0.04] focus-visible:outline-2 focus-visible:outline-navy"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                    toneStyles[alert.tone],
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug text-navy">
                    {alert.title}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-navy/55">
                    {showRep && alert.repName ? `${alert.repName} · ` : ""}
                    {alert.detail}
                  </span>
                </span>
                <ChevronRight
                  className="mt-2 size-4 shrink-0 text-navy/25 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
      {hidden > 0 ? (
        <div className="px-5 pb-4 pt-1">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="rep-press flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-navy/[0.05] text-xs font-semibold text-navy/70 hover:bg-navy/[0.09] hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            {expanded ? "Show less" : `Show ${hidden} more`}
            <ChevronDown
              className={cn("size-3.5 transition-transform duration-300", expanded && "rotate-180")}
              aria-hidden
            />
          </button>
        </div>
      ) : (
        <div className="pb-2" />
      )}
    </>
  );
}
