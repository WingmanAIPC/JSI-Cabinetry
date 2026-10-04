"use client";

import { useState } from "react";
import { money } from "@/lib/rep/format";
import type { WeekPoint } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

function niceCeiling(value: number) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((item) => item * magnitude >= value) ?? 10;
  return step * magnitude;
}

// Weekly shipments: one series, one hue. Finished weeks are solid; the week in
// progress is a lighter step of the same navy so it reads as partial.
export function WeeklyBars({ weeks }: { weeks: WeekPoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  const ceiling = niceCeiling(Math.max(...weeks.map((week) => week.value)));
  const ticks = [ceiling, ceiling / 2, 0];
  const shown = active === null ? null : weeks[active];

  return (
    <figure>
      <div className="flex gap-3">
        <div
          aria-hidden
          className="flex h-40 w-10 shrink-0 flex-col justify-between text-right text-[10px] tabular-nums leading-none text-navy/45"
        >
          {ticks.map((tick) => (
            <span key={tick} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {money(tick)}
            </span>
          ))}
        </div>
        <div className="relative h-40 flex-1" onPointerLeave={() => setActive(null)}>
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((tick) => (
              <span key={tick} className="h-px w-full bg-navy/[0.08]" />
            ))}
          </div>
          <ul className="absolute inset-0 flex items-end gap-1 sm:gap-2">
            {weeks.map((week, index) => (
              <li key={week.label} className="relative flex h-full flex-1 items-end justify-center">
                <button
                  type="button"
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(index)}
                  aria-label={`Week of ${week.label}: ${money(week.value, false)}${week.current ? " so far" : ""}`}
                  className="group flex h-full w-full items-end justify-center outline-none"
                >
                  <span
                    className={cn(
                      "rep-bar w-full max-w-6 rounded-t-[4px] transition-opacity duration-200 group-focus-visible:ring-2 group-focus-visible:ring-navy group-focus-visible:ring-offset-2",
                      week.current ? "bg-navy/35" : "bg-navy",
                      active !== null && active !== index && "opacity-45",
                    )}
                    style={
                      {
                        height: `${Math.max(2, (week.value / ceiling) * 100)}%`,
                        "--i": index,
                      } as React.CSSProperties
                    }
                  />
                </button>
              </li>
            ))}
          </ul>
          {shown && active !== null ? (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-navy px-2.5 py-1.5 text-ivory shadow-lg"
              style={{
                left: `${Math.min(88, Math.max(12, ((active + 0.5) / weeks.length) * 100))}%`,
              }}
            >
              <p className="text-sm font-semibold leading-tight">{money(shown.value, false)}</p>
              <p className="text-[10px] leading-tight text-ivory/65">
                Week of {shown.label}
                {shown.current ? " · so far" : ""}
              </p>
            </div>
          ) : null}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-between pl-[3.25rem] text-[10px] text-navy/45">
        <span>{weeks[0]?.label}</span>
        <span>{weeks[Math.floor(weeks.length / 2)]?.label}</span>
        <span>This week</span>
      </div>
      <details className="mt-3 text-xs text-navy/60">
        <summary className="cursor-pointer select-none font-medium underline-offset-4 hover:underline">
          View as table
        </summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr className="text-navy/45">
              <th className="py-1 font-medium">Week of</th>
              <th className="py-1 text-right font-medium">Shipped</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.label} className="border-t border-navy/[0.06]">
                <td className="py-1">
                  {week.label}
                  {week.current ? " (in progress)" : ""}
                </td>
                <td className="py-1 text-right">{money(week.value, false)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
