"use client";

import { useState } from "react";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import { deleteVisualizerJob } from "@/app/admin/actions";
import { DeleteButton, EmptyNote } from "@/components/admin/forms";
import { Card, PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminJob } from "@/lib/admin-types";
import type { Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const states: Record<AdminJob["state"], { label: string; tone: Tone }> = {
  ready: { label: "Ready", tone: "good" },
  failed: { label: "Failed", tone: "critical" },
  working: { label: "In progress", tone: "info" },
};

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "failed", label: "Failed", test: (job: AdminJob) => job.state === "failed" },
  { id: "ready", label: "Ready", test: (job: AdminJob) => job.state === "ready" },
  { id: "working", label: "In progress", test: (job: AdminJob) => job.state === "working" },
] as const;

export function JobsView({ jobs }: { jobs: AdminJob[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = jobs.filter(test);
  const failed = jobs.filter((job) => job.state === "failed").length;

  const stats = [
    { label: "Sessions", value: jobs.length, detail: "most recent" },
    {
      label: "Renders",
      value: jobs.reduce((sum, job) => sum + job.renders, 0),
      detail: "finished images",
    },
    { label: "Failed", value: failed, detail: failed ? "need a look" : "none in this list" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Public site"
        title="Visualizer renders"
        description="Each time a visitor uploads a kitchen photo and picks door styles, the session lands here with its results."
      />
      <Card className="mb-4 overflow-hidden lg:mb-6">
        <dl className="grid grid-cols-3 gap-px bg-navy/[0.07]">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card p-4 sm:p-5">
              <dt className="text-xs text-navy/55">{stat.label}</dt>
              <dd className="mt-1.5 text-2xl font-semibold tracking-tight text-navy">{stat.value}</dd>
              <dd className="mt-0.5 text-xs text-navy/55">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div>
        <div className="rep-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(chipClass, "rep-press", chipState(filter === item.id))}
            >
              {item.label}
              <span className="text-[11px] opacity-60">{jobs.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4">
            {visible.map((job, index) => (
              <li
                key={job.shareId}
                style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
                className="rep-rise rounded-3xl border border-navy/[0.07] bg-card p-4 shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)] sm:p-5"
              >
                <div className="flex gap-4">
                  <span
                    role="img"
                    aria-label="Render preview"
                    className="block aspect-[4/3] w-24 shrink-0 self-start rounded-2xl bg-stone bg-cover bg-center ring-1 ring-navy/10 sm:w-28"
                    style={
                      job.preview
                        ? { backgroundImage: `url(${JSON.stringify(job.preview)})` }
                        : undefined
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <TonePill tone={states[job.state].tone}>{states[job.state].label}</TonePill>
                      <span className="text-xs text-navy/50" title={job.createdAt}>
                        {job.created}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-navy">
                      {job.renders} of {job.styles.length || job.renders}{" "}
                      {(job.styles.length || job.renders) === 1 ? "style" : "styles"} rendered
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-navy/45">{job.shareId}</p>
                  </div>
                </div>
                {job.errors.length ? (
                  <ul className="mt-3 space-y-1 rounded-2xl bg-[#f8e2df] px-3.5 py-2.5 text-xs leading-relaxed text-[#962a22]">
                    {job.errors.map((error, position) => (
                      <li key={position} className="flex items-start gap-2">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        <span>
                          <span className="font-semibold">{error.style}:</span> {error.message}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-navy/[0.07] pt-3">
                  <a
                    href={`/visualizer/${job.shareId}`}
                    className="rep-press inline-flex h-9 items-center gap-1 rounded-full border border-navy/15 bg-white px-3.5 text-xs font-semibold text-navy hover:border-navy/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    Open result
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                  <DeleteButton
                    action={deleteVisualizerJob}
                    name="shareId"
                    value={job.shareId}
                    what="this session"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {jobs.length ? "No sessions match that filter." : "No visualizer sessions yet."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
