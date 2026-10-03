"use client";

import { useState, useTransition } from "react";
import { NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { logVisit } from "@/app/rep/(app)/actions";
import { chipClass, chipState, fieldClass } from "@/components/rep/ui";
import { daysAgo } from "@/lib/rep/format";
import type { Stop, Visit } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const kinds: Stop["kind"][] = [
  "Showroom visit",
  "Line training",
  "Display install",
  "Jobsite",
  "Prospect call",
];

export function VisitLog({ accountId, visits }: { accountId: string; visits: Visit[] }) {
  const [added, setAdded] = useState<Visit[]>([]);
  const [kind, setKind] = useState<Stop["kind"]>("Showroom visit");
  const [summary, setSummary] = useState("");
  const [pending, start] = useTransition();
  const timeline = [...added, ...visits];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    start(async () => {
      const result = await logVisit({ accountId, kind, summary });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setAdded((current) => [result.data, ...current]);
      setSummary("");
      toast.success("Visit logged");
    });
  }

  return (
    <div className="px-5 pb-5 pt-4">
      <form onSubmit={submit} className="rounded-2xl border border-navy/[0.07] bg-white/70 p-3.5">
        <div className="rep-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {kinds.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
              className={cn(chipClass, "h-8 px-3 text-xs", chipState(kind === item))}
            >
              {item}
            </button>
          ))}
        </div>
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          rows={3}
          maxLength={600}
          required
          aria-label="Visit notes"
          placeholder="What happened, and what did you promise?"
          className={cn(fieldClass, "mt-3 resize-none")}
        />
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <p className="text-[11px] leading-snug text-navy/45">Use your keyboard&apos;s mic to dictate.</p>
          <button
            type="submit"
            disabled={pending || summary.trim().length < 4}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-navy px-4 text-sm font-semibold text-ivory transition-colors hover:bg-[#152a47] disabled:opacity-45"
          >
            <NotebookPen className="size-4" aria-hidden />
            {pending ? "Saving…" : "Log visit"}
          </button>
        </div>
      </form>

      <ol className="mt-5 space-y-4">
        {timeline.map((visit) => (
          <li key={visit.id} className="relative border-l border-navy/10 pl-4">
            <span
              aria-hidden
              className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 border-card bg-navy"
            />
            <p className="text-xs font-semibold text-navy">
              {visit.kind}
              <span className="ml-2 font-normal text-navy/45">
                {daysAgo(visit.daysAgo)} · {visit.by}
              </span>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-navy/75">{visit.summary}</p>
          </li>
        ))}
        {timeline.length === 0 ? (
          <li className="text-sm text-navy/55">No visits logged yet.</li>
        ) : null}
      </ol>
    </div>
  );
}
