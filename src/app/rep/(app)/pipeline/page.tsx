import type { Metadata } from "next";
import { PipelineBoard } from "@/components/rep/pipeline-board";
import { Card, PageHeader } from "@/components/rep/ui";
import { getViewer, listQuotes } from "@/lib/rep/data";
import { money } from "@/lib/rep/format";

export const metadata: Metadata = { title: "Pipeline" };

export default async function PipelinePage() {
  const [quotes, viewer] = await Promise.all([listQuotes(), getViewer()]);
  const open = quotes.filter((quote) => quote.stage !== "Won" && quote.stage !== "Lost");
  const sum = (rows: typeof quotes) => rows.reduce((total, quote) => total + quote.value, 0);
  const verbal = open.filter((quote) => quote.stage === "Verbal yes");
  const expiring = open.filter((quote) => quote.expiresInDays <= 7);
  const won = quotes.filter((quote) => quote.stage === "Won");
  const lost = quotes.filter((quote) => quote.stage === "Lost");
  const decided = won.length + lost.length;

  const stats = [
    { label: "Open quotes", value: money(sum(open)), detail: `${open.length} projects` },
    { label: "Verbal yes", value: money(sum(verbal)), detail: `${verbal.length} waiting on paperwork` },
    { label: "Expiring in 7 days", value: String(expiring.length), detail: money(sum(expiring)) },
    {
      label: "Close rate",
      value: decided ? `${Math.round((won.length / decided) * 100)}%` : "—",
      detail: `${won.length} won · ${lost.length} lost`,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Pipeline"
        description="Every quote your dealers have in play, sorted by what expires first."
      />
      <Card className="mb-4 overflow-hidden lg:mb-6">
        <dl className="grid grid-cols-2 gap-px bg-navy/[0.07] lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card p-4 sm:p-5">
              <dt className="text-xs text-navy/55">{stat.label}</dt>
              <dd className="mt-1.5 text-2xl font-semibold tracking-tight text-navy">{stat.value}</dd>
              <dd className="mt-0.5 text-xs text-navy/55">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <PipelineBoard quotes={quotes} />
    </>
  );
}
