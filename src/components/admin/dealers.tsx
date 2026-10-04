"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { deleteDealer, saveDealer } from "@/app/admin/actions";
import {
  ActionForm,
  DeleteButton,
  EditDisclosure,
  EmptyNote,
  Field,
  SearchBox,
  SubmitButton,
  Toggle,
  inputClass,
} from "@/components/admin/forms";
import { Card, PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminDealer } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "active", label: "On the site", test: (dealer: AdminDealer) => dealer.active },
  { id: "hidden", label: "Hidden", test: (dealer: AdminDealer) => !dealer.active },
  { id: "unrouted", label: "No ZIP codes", test: (dealer: AdminDealer) => !dealer.zipPrefixes.length },
] as const;

function DealerFields({ dealer }: { dealer?: AdminDealer }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
      <Field label="Dealer name" className="col-span-2 sm:col-span-6">
        <input name="name" defaultValue={dealer?.name} required className={inputClass} />
      </Field>
      <Field label="City" className="col-span-2 sm:col-span-3">
        <input name="city" defaultValue={dealer?.city} required className={inputClass} />
      </Field>
      <Field label="State" className="sm:col-span-1">
        <input
          name="state"
          defaultValue={dealer?.state}
          required
          maxLength={2}
          placeholder="MA"
          className={cn(inputClass, "uppercase")}
        />
      </Field>
      <Field label="Region" className="sm:col-span-2">
        <input name="region" defaultValue={dealer?.region ?? ""} className={inputClass} />
      </Field>
      <Field label="Email" className="col-span-2 sm:col-span-3">
        <input name="email" type="email" defaultValue={dealer?.email ?? ""} className={inputClass} />
      </Field>
      <Field label="Phone" className="col-span-2 sm:col-span-3">
        <input name="phone" type="tel" defaultValue={dealer?.phone ?? ""} className={inputClass} />
      </Field>
      <Field
        label="ZIP code prefixes"
        hint="Leads whose ZIP starts with one of these go to this dealer. Separate with commas."
        className="col-span-2 sm:col-span-6"
      >
        <input
          name="zipPrefixes"
          defaultValue={dealer?.zipPrefixes.join(", ")}
          placeholder="021, 022, 024"
          inputMode="numeric"
          className={inputClass}
        />
      </Field>
    </div>
  );
}

export function DealersView({
  dealers,
  initialAdding = false,
}: {
  dealers: AdminDealer[];
  initialAdding?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [adding, setAdding] = useState(initialAdding);

  const needle = query.trim().toLowerCase();
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = dealers.filter(
    (dealer) =>
      test(dealer) &&
      (!needle ||
        `${dealer.name} ${dealer.city} ${dealer.state} ${dealer.region ?? ""}`
          .toLowerCase()
          .includes(needle)),
  );
  const live = dealers.filter((dealer) => dealer.active).length;

  return (
    <>
      <PageHeader
        eyebrow="Public site"
        title="Dealers"
        description={`${live} of ${dealers.length} dealers appear on Find a Dealer. ZIP code prefixes steer each new lead to the right one.`}
      >
        <button
          type="button"
          onClick={() => setAdding((value) => !value)}
          aria-expanded={adding}
          className="rep-press inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory hover:bg-[#152a47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {adding ? <X className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {adding ? "Close" : "Add dealer"}
        </button>
      </PageHeader>

      {adding ? (
        <Card className="rep-rise mb-4 p-5 lg:mb-6">
          <h2 className="font-heading text-lg tracking-tight text-navy">New dealer</h2>
          <ActionForm action={saveDealer} saved="Dealer added" className="mt-4">
            <DealerFields />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Toggle name="active" label="Show on Find a Dealer" defaultChecked />
              <SubmitButton>Add dealer</SubmitButton>
            </div>
          </ActionForm>
        </Card>
      ) : null}

      <div>
        <SearchBox value={query} onChange={setQuery} label="Search dealers, towns, regions" />
        <div className="rep-scroll-x -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(chipClass, "rep-press", chipState(filter === item.id))}
            >
              {item.label}
              <span className="text-[11px] opacity-60">{dealers.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4">
            {visible.map((dealer, index) => (
              <li
                key={dealer.id}
                className="rep-rise"
                style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
              >
                <EditDisclosure
                  summary={
                    <>
                      <p className="truncate font-heading text-lg leading-tight tracking-tight text-navy">
                        {dealer.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-navy/55">
                        {dealer.city}, {dealer.state}
                        {dealer.region ? ` · ${dealer.region}` : ""}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <TonePill tone={dealer.active ? "good" : "neutral"}>
                          {dealer.active ? "On the site" : "Hidden"}
                        </TonePill>
                        {dealer.zipPrefixes.length ? (
                          <span className="text-[11px] text-navy/55">
                            ZIP {dealer.zipPrefixes.slice(0, 4).join(", ")}
                            {dealer.zipPrefixes.length > 4
                              ? ` +${dealer.zipPrefixes.length - 4}`
                              : ""}
                          </span>
                        ) : (
                          <TonePill tone="warn">No ZIP codes</TonePill>
                        )}
                      </div>
                    </>
                  }
                >
                  <ActionForm action={saveDealer} saved={`Saved ${dealer.name}`}>
                    <input type="hidden" name="id" value={dealer.id} />
                    <DealerFields dealer={dealer} />
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <Toggle
                        name="active"
                        label="Show on Find a Dealer"
                        defaultChecked={dealer.active}
                      />
                      <SubmitButton>Save</SubmitButton>
                    </div>
                  </ActionForm>
                  <div className="mt-4 border-t border-navy/[0.07] pt-3">
                    <DeleteButton
                      action={deleteDealer}
                      name="id"
                      value={dealer.id}
                      what={dealer.name}
                    />
                  </div>
                </EditDisclosure>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {dealers.length ? "No dealers match that search." : "No dealers yet. Add the first one."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
