"use client";

import { useState } from "react";
import { ArrowUpRight, Mail, MapPin, Phone, Store } from "lucide-react";
import { assignLeadDealer, deleteLead } from "@/app/admin/actions";
import { ActionForm, DeleteButton, EmptyNote, SubmitButton, inputClass } from "@/components/admin/forms";
import { Card, PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminDealerOption, AdminLead, AdminLeadKind } from "@/lib/admin-types";
import { telHref } from "@/lib/rep/format";
import type { Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const kinds: Record<AdminLeadKind, { label: string; tone: Tone }> = {
  homeowner: { label: "Homeowner", tone: "info" },
  dealer_inquiry: { label: "Wants to be a dealer", tone: "good" },
  contact: { label: "Contact form", tone: "neutral" },
};

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "open", label: "Unassigned", test: (lead: AdminLead) => !lead.dealerId },
  { id: "homeowner", label: "Homeowners", test: (lead: AdminLead) => lead.kind === "homeowner" },
  { id: "dealer", label: "Dealer inquiries", test: (lead: AdminLead) => lead.kind === "dealer_inquiry" },
  { id: "design", label: "With a design", test: (lead: AdminLead) => Boolean(lead.design) },
] as const;

export function LeadsView({
  leads,
  dealers,
}: {
  leads: AdminLead[];
  dealers: AdminDealerOption[];
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = leads.filter(test);
  const open = leads.filter((lead) => !lead.dealerId).length;

  const stats = [
    { label: "This week", value: leads.filter((lead) => lead.recent).length, detail: "new inquiries" },
    { label: "Unassigned", value: open, detail: open ? "waiting for a dealer" : "all have a dealer" },
    {
      label: "With a design",
      value: leads.filter((lead) => lead.design).length,
      detail: "came from the visualizer",
    },
    { label: "Showing", value: leads.length, detail: "most recent" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Public site"
        title="Leads"
        description="Every inquiry sent through the site. Each one is given a dealer automatically when it arrives; change or clear it here."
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
              <span className="text-[11px] opacity-60">{leads.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
            {visible.map((lead, index) => (
              <li
                key={lead.id}
                style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
                className="rep-rise flex flex-col rounded-3xl border border-navy/[0.07] bg-card shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)]"
              >
                <div className="flex-1 p-5">
                  <div className="flex gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <TonePill tone={kinds[lead.kind].tone} icon={false}>
                          {kinds[lead.kind].label}
                        </TonePill>
                        <span className="text-xs text-navy/50" title={lead.receivedAt}>
                          {lead.received}
                        </span>
                      </div>
                      <p className="mt-2.5 font-heading text-lg leading-tight tracking-tight text-navy">
                        {lead.name}
                      </p>
                      {lead.company ? <p className="text-xs text-navy/55">{lead.company}</p> : null}
                      <ul className="mt-2.5 space-y-1.5 text-sm text-navy/75">
                        {lead.email ? (
                          <li className="flex items-center gap-2">
                            <Mail className="size-3.5 shrink-0 text-navy/40" aria-hidden />
                            <a
                              href={`mailto:${lead.email}`}
                              className="truncate underline-offset-4 hover:underline"
                            >
                              {lead.email}
                            </a>
                          </li>
                        ) : null}
                        {lead.phone ? (
                          <li className="flex items-center gap-2">
                            <Phone className="size-3.5 shrink-0 text-navy/40" aria-hidden />
                            <a href={telHref(lead.phone)} className="underline-offset-4 hover:underline">
                              {lead.phone}
                            </a>
                          </li>
                        ) : null}
                        {lead.place ? (
                          <li className="flex items-center gap-2">
                            <MapPin className="size-3.5 shrink-0 text-navy/40" aria-hidden />
                            {lead.place}
                          </li>
                        ) : null}
                      </ul>
                    </div>
                    {lead.design ? (
                      <a
                        href={`/visualizer/${lead.design.shareId}`}
                        className="rep-press group block w-24 shrink-0 self-start sm:w-28"
                      >
                        <span
                          role="img"
                          aria-label="Their visualizer design"
                          className="block aspect-[4/3] rounded-2xl bg-stone bg-cover bg-center ring-1 ring-navy/10"
                          style={
                            lead.design.preview
                              ? { backgroundImage: `url(${JSON.stringify(lead.design.preview)})` }
                              : undefined
                          }
                        />
                        <span className="mt-1.5 flex items-center gap-0.5 text-[11px] font-semibold text-navy/60 group-hover:text-navy">
                          Open design
                          <ArrowUpRight className="size-3" aria-hidden />
                        </span>
                      </a>
                    ) : null}
                  </div>
                  {lead.message ? (
                    <p className="mt-3.5 rounded-2xl bg-navy/[0.04] px-3.5 py-2.5 text-sm leading-relaxed text-navy/80">
                      {lead.message}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 border-t border-navy/[0.07] px-5 py-3">
                  <ActionForm
                    action={assignLeadDealer}
                    saved={`Updated ${lead.name}'s dealer`}
                    className="flex min-w-0 basis-full items-center gap-2 sm:flex-1 sm:basis-0"
                  >
                    <input type="hidden" name="id" value={lead.id} />
                    <Store
                      className={cn(
                        "size-4 shrink-0",
                        lead.dealerId ? "text-[#1f5137]" : "text-[#774a09]",
                      )}
                      aria-hidden
                    />
                    <select
                      name="dealerId"
                      defaultValue={lead.dealerId ?? ""}
                      aria-label={`Dealer for ${lead.name}`}
                      className={cn(inputClass, "h-11 min-w-0 flex-1 rounded-full py-0")}
                    >
                      <option value="">Unassigned</option>
                      {dealers.map((dealer) => (
                        <option key={dealer.id} value={dealer.id}>
                          {dealer.name}
                        </option>
                      ))}
                    </select>
                    <SubmitButton variant="quiet">Save</SubmitButton>
                  </ActionForm>
                  <DeleteButton action={deleteLead} name="id" value={lead.id} what="this lead" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {leads.length ? "No leads match that filter." : "No leads yet. New inquiries land here."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
