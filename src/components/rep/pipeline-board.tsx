"use client";

import { useState } from "react";
import { QuoteCard } from "@/components/rep/rows";
import { chipClass, chipState } from "@/components/rep/ui";
import { money } from "@/lib/rep/format";
import type { Quote, QuoteStage } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const OPEN: QuoteStage[] = ["Draft", "Sent", "Revising", "Verbal yes"];
const CLOSED: QuoteStage[] = ["Won", "Lost"];

// One board, two shapes: a stage picker with a single list on a phone, and
// every open stage side by side on a wide screen.
export function PipelineBoard({ quotes }: { quotes: Quote[] }) {
  const [stage, setStage] = useState<QuoteStage>("Sent");
  const of = (name: QuoteStage) =>
    quotes.filter((quote) => quote.stage === name).sort((a, b) => a.expiresInDays - b.expiresInDays);
  const total = (name: QuoteStage) => of(name).reduce((sum, quote) => sum + quote.value, 0);

  return (
    <div>
      <div className="rep-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:hidden">
        {[...OPEN, ...CLOSED].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={stage === name}
            onClick={() => setStage(name)}
            className={cn(chipClass, chipState(stage === name))}
          >
            {name}
            <span className="text-[11px] opacity-60">{of(name).length}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-0 lg:grid-cols-4">
        {OPEN.map((name) => (
          <section
            key={name}
            aria-label={`${name} quotes`}
            className={cn(
              "rounded-3xl border border-navy/[0.07] bg-card p-3 shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)]",
              stage === name ? "block" : "hidden lg:block",
            )}
          >
            <header className="flex items-baseline justify-between px-2 pb-3 pt-1.5">
              <h2 className="font-heading text-base tracking-tight text-navy">
                {name}
                <span className="ml-2 font-sans text-xs font-semibold text-navy/40">
                  {of(name).length}
                </span>
              </h2>
              <span className="text-sm font-semibold tabular-nums text-navy">
                {money(total(name))}
              </span>
            </header>
            <div className="space-y-2.5">
              {of(name).map((quote) => (
                <QuoteCard key={quote.id} quote={quote} />
              ))}
              {of(name).length === 0 ? (
                <p className="px-2 pb-3 text-sm text-navy/50">Nothing at this stage.</p>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-2">
        {CLOSED.map((name) => (
          <section
            key={name}
            aria-label={`${name} quotes`}
            className={cn(
              "rounded-3xl border border-navy/[0.07] bg-card p-3",
              stage === name ? "block" : "hidden lg:block",
            )}
          >
            <header className="flex items-baseline justify-between px-2 pb-3 pt-1.5">
              <h2 className="font-heading text-base tracking-tight text-navy">
                {name} <span className="font-sans text-xs font-normal text-navy/45">last 45 days</span>
              </h2>
              <span className="text-sm font-semibold tabular-nums text-navy">
                {money(total(name))}
              </span>
            </header>
            <div className="space-y-2.5">
              {of(name).map((quote) => (
                <QuoteCard key={quote.id} quote={quote} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
