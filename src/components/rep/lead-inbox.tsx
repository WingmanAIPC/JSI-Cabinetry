"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Globe, MapPin, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import { routeLead } from "@/app/rep/(app)/actions";
import { DoorThumb, TonePill, fieldClass } from "@/components/rep/ui";
import { hoursAgo } from "@/lib/rep/format";
import type { Lead, LeadStatus, Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

type Dealer = { id: string; name: string; place: string; zip: string };

const statusTone: Record<LeadStatus, Tone> = {
  New: "warn",
  Routed: "info",
  Contacted: "info",
  Quoted: "good",
};

// Closest dealer by ZIP prefix — a starting suggestion the rep can override.
function nearest(zip: string, dealers: Dealer[]) {
  const target = Number(zip.slice(0, 3));
  if (Number.isNaN(target) || !dealers.length) return dealers[0]?.id ?? "";
  return [...dealers].sort(
    (a, b) =>
      Math.abs(Number(a.zip.slice(0, 3)) - target) - Math.abs(Number(b.zip.slice(0, 3)) - target),
  )[0].id;
}

function LeadCard({
  lead,
  dealers,
  canManageSite,
}: {
  lead: Lead;
  dealers: Dealer[];
  canManageSite: boolean;
}) {
  const [routed, setRouted] = useState<{ accountId: string; accountName: string } | null>(null);
  const [choice, setChoice] = useState(() => nearest(lead.zip, dealers));
  const [pending, start] = useTransition();
  const status: LeadStatus = routed ? "Routed" : lead.status;
  const dealerName = routed?.accountName ?? lead.accountName;
  const dealerId = routed?.accountId ?? lead.accountId;

  function route() {
    start(async () => {
      const result = await routeLead({ leadId: lead.id, accountId: choice });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setRouted(result.data);
      toast.success(`Sent to ${result.data.accountName}`);
    });
  }

  return (
    <li className="rounded-3xl border border-navy/[0.07] bg-card p-4 shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)] sm:p-5">
      <div className="flex items-start gap-3.5">
        {lead.styleSlug && lead.styleName ? (
          <DoorThumb slug={lead.styleSlug} name={lead.styleName} className="w-12" />
        ) : (
          <span className="flex aspect-[3/4] w-12 shrink-0 items-center justify-center rounded-lg bg-navy/[0.06] text-navy/45">
            <Globe className="size-5" aria-hidden />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="font-heading text-lg leading-tight tracking-tight text-navy">{lead.name}</p>
            <TonePill tone={statusTone[status]} icon={status === "New" ? undefined : false}>
              {status}
            </TonePill>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-navy/55">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" aria-hidden />
              {lead.place}
            </span>
            <span className="inline-flex items-center gap-1">
              {lead.source === "Visualizer" ? <WandSparkles className="size-3" aria-hidden /> : null}
              {lead.source}
            </span>
            <span>{hoursAgo(lead.ageHours)}</span>
          </p>
          {lead.styleName ? (
            <p className="mt-1.5 text-xs font-medium text-navy/75">Rendered in {lead.styleName}</p>
          ) : null}
        </div>
      </div>
      {lead.note ? <p className="mt-3 text-sm leading-relaxed text-navy/75">{lead.note}</p> : null}

      {lead.live ? (
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy/[0.07] pt-3 text-xs text-navy/55">
          <span>
            {dealerName ? `Auto-matched to ${dealerName}` : "No dealer matched this ZIP yet"}
          </span>
          {canManageSite ? (
            <Link href="/admin/leads" className="inline-flex items-center gap-1 font-semibold text-navy">
              Assign in site admin
              <ArrowRight className="size-3" aria-hidden />
            </Link>
          ) : null}
        </p>
      ) : status === "New" ? (
        <div className="mt-4 flex flex-col gap-2 border-t border-navy/[0.07] pt-4 sm:flex-row">
          <label className="sr-only" htmlFor={`route-${lead.id}`}>
            Dealer for {lead.name}
          </label>
          <select
            id={`route-${lead.id}`}
            value={choice}
            onChange={(event) => setChoice(event.target.value)}
            className={cn(fieldClass, "rounded-full sm:flex-1")}
          >
            {dealers.map((dealer) => (
              <option key={dealer.id} value={dealer.id}>
                {dealer.name} — {dealer.place}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={route}
            disabled={pending || !choice}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory transition-colors hover:bg-[#152a47] disabled:opacity-50"
          >
            {pending ? "Sending…" : "Route to dealer"}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      ) : dealerName ? (
        <p className="mt-3 border-t border-navy/[0.07] pt-3 text-xs text-navy/55">
          With{" "}
          {dealerId ? (
            <Link
              href={`/rep/accounts/${dealerId}`}
              className="font-semibold text-navy underline-offset-4 hover:underline"
            >
              {dealerName}
            </Link>
          ) : (
            <span className="font-semibold text-navy">{dealerName}</span>
          )}
        </p>
      ) : null}
    </li>
  );
}

export function LeadInbox({
  live,
  sample,
  dealers,
  canManageSite,
}: {
  live: Lead[];
  sample: Lead[];
  dealers: Dealer[];
  canManageSite: boolean;
}) {
  return (
    <div className="space-y-8">
      {live.length ? (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#2f7a55] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-[#2f7a55]" />
            </span>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/55">
              Live from the website
            </h2>
          </div>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
            {live.map((lead) => (
              <LeadCard key={lead.id} lead={lead} dealers={dealers} canManageSite={canManageSite} />
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        {live.length ? (
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/55">
            Sample leads
          </h2>
        ) : null}
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
          {sample.map((lead) => (
            <LeadCard key={lead.id} lead={lead} dealers={dealers} canManageSite={canManageSite} />
          ))}
        </ul>
      </section>
    </div>
  );
}
