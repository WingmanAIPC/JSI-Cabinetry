"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { requestSample } from "@/app/rep/(app)/actions";
import { DoorThumb, TonePill, chipClass, chipState, fieldClass } from "@/components/rep/ui";
import { money } from "@/lib/rep/format";
import type { StockRow, Tone, Toolkit, ToolkitStyle } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const layouts = [
  { label: "Galley", feet: 16 },
  { label: "10 × 10", feet: 20 },
  { label: "L + island", feet: 32 },
  { label: "Large", feet: 44 },
];

const ASSEMBLED_UPLIFT = 1.14;

export function Estimator({ priceIndex }: { priceIndex: Toolkit["priceIndex"] }) {
  const [feet, setFeet] = useState(20);
  const [series, setSeries] = useState(priceIndex[0]?.series ?? "");
  const [assembled, setAssembled] = useState(true);
  const row = priceIndex.find((item) => item.series === series) ?? priceIndex[0];
  const factor = assembled ? ASSEMBLED_UPLIFT : 1;
  const low = Math.round((feet * row.lowPerFoot * factor) / 50) * 50;
  const high = Math.round((feet * row.highPerFoot * factor) / 50) * 50;

  return (
    <div className="p-5 pt-4">
      <div className="rounded-2xl bg-navy p-5 text-ivory">
        <p className="text-xs text-ivory/60">Budget range, dealer cost</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">
          {money(low, false)} – {money(high, false)}
        </p>
        <p className="mt-1 text-xs text-ivory/60">
          {feet} linear ft · {row.series} · {assembled ? "assembled" : "RTA"}
        </p>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="estimator-feet" className="text-xs font-semibold text-navy/65">
            Cabinet run
          </label>
          <span className="text-sm font-semibold tabular-nums text-navy">{feet} ft</span>
        </div>
        <input
          id="estimator-feet"
          type="range"
          min={8}
          max={60}
          step={1}
          value={feet}
          onChange={(event) => setFeet(Number(event.target.value))}
          className="mt-2 w-full accent-[#0b1f3a]"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {layouts.map((layout) => (
            <button
              key={layout.label}
              type="button"
              aria-pressed={feet === layout.feet}
              onClick={() => setFeet(layout.feet)}
              className={cn(chipClass, "h-8 px-3 text-xs", chipState(feet === layout.feet))}
            >
              {layout.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-navy/65">Product line</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {priceIndex.map((item) => (
              <button
                key={item.series}
                type="button"
                aria-pressed={series === item.series}
                onClick={() => setSeries(item.series)}
                className={cn(chipClass, "h-8 px-3 text-xs", chipState(series === item.series))}
              >
                {item.series}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-navy/65">Ships as</p>
          <div className="mt-1.5 flex gap-1.5">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={assembled === value}
                onClick={() => setAssembled(value)}
                className={cn(chipClass, "h-8 px-3 text-xs", chipState(assembled === value))}
              >
                {value ? "Assembled" : "RTA"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="mt-5 space-y-1.5 border-t border-navy/[0.07] pt-4 text-xs text-navy/70">
        {row.build.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <Check className="mt-0.5 size-3 shrink-0 text-navy/45" aria-hidden />
            {line}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] leading-relaxed text-navy/45">
        Planning figures from sample per-foot rates — not a quote. Final pricing comes from the
        price book and the dealer&apos;s design.
      </p>
    </div>
  );
}

const stockTone: Record<StockRow["byWarehouse"][number]["status"], Tone> = {
  "In stock": "good",
  Low: "warn",
  Backorder: "critical",
};

export function StockBoard({ stock }: { stock: StockRow[] }) {
  const warehouses = stock[0]?.byWarehouse.map((item) => item.warehouse) ?? [];
  const [warehouse, setWarehouse] = useState(warehouses[0] ?? "");

  return (
    <div className="p-5 pt-4">
      <div className="rep-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {warehouses.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={warehouse === name}
            onClick={() => setWarehouse(name)}
            className={cn(chipClass, "h-8 px-3 text-xs", chipState(warehouse === name))}
          >
            {name.split(",")[0]}
          </button>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-navy/[0.07]">
        {stock.map((row) => {
          const cell = row.byWarehouse.find((item) => item.warehouse === warehouse);
          if (!cell) return null;
          return (
            <li key={row.collection} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy">{row.collection}</p>
                <p className="text-xs text-navy/50">{row.series}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-xs tabular-nums text-navy/60">{cell.shipDays}</span>
                <TonePill tone={stockTone[cell.status]}>{cell.status}</TonePill>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DoorFinder({
  styles,
  accounts,
}: {
  styles: ToolkitStyle[];
  accounts: Toolkit["accounts"];
}) {
  const lines = useMemo(() => ["All", ...new Set(styles.map((style) => style.series))], [styles]);
  const [line, setLine] = useState("All");
  const [selected, setSelected] = useState<ToolkitStyle | null>(null);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [pending, start] = useTransition();
  const visible = styles.filter((style) => line === "All" || style.series === line);

  function order() {
    if (!selected) return;
    start(async () => {
      const result = await requestSample({ accountId, styleSlug: selected.slug, quantity });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Sample order ${result.data.reference} placed`, {
        description: `${quantity} × ${result.data.styleName} to ${result.data.accountName}`,
      });
      setSelected(null);
      setQuantity(1);
    });
  }

  return (
    <div className="p-5 pt-4">
      <div className="rep-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {lines.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={line === name}
            onClick={() => setLine(name)}
            className={cn(chipClass, "h-8 px-3 text-xs", chipState(line === name))}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
        {visible.map((style) => {
          const active = selected?.slug === style.slug;
          return (
            <li key={style.slug}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(active ? null : style)}
                className="group block w-full text-left outline-none"
              >
                <DoorThumb
                  slug={style.slug}
                  name={style.name}
                  className={cn(
                    "w-full rounded-xl transition-shadow duration-300 group-focus-visible:ring-2 group-focus-visible:ring-navy",
                    active && "ring-2 ring-navy ring-offset-2 ring-offset-card",
                  )}
                />
                <span className="mt-2 block truncate text-xs font-semibold text-navy">
                  {style.name}
                </span>
                <span className="block truncate text-[11px] text-navy/50">{style.finish}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {selected ? (
        <div className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 mt-5 rounded-2xl border border-navy/10 bg-white p-4 shadow-[0_18px_40px_-16px_rgba(11,31,58,0.45)] lg:bottom-6">
          <div className="flex items-center gap-3">
            <DoorThumb slug={selected.slug} name={selected.name} className="w-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy">{selected.name}</p>
              <p className="truncate text-xs text-navy/55">
                {selected.series} · {selected.doorStyle} · {selected.finish}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="sample-dealer" className="sr-only">
              Ship sample to
            </label>
            <select
              id="sample-dealer"
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              className={cn(fieldClass, "rounded-full sm:flex-1")}
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <div className="flex h-11 items-center rounded-full border border-navy/15 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Fewer doors"
                  className="flex size-11 items-center justify-center text-navy"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(6, value + 1))}
                  aria-label="More doors"
                  className="flex size-11 items-center justify-center text-navy"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
              <button
                type="button"
                onClick={order}
                disabled={pending || !accountId}
                className="h-11 flex-1 rounded-full bg-navy px-5 text-sm font-semibold text-ivory transition-colors hover:bg-[#152a47] disabled:opacity-50 sm:flex-none"
              >
                {pending ? "Ordering…" : "Send sample door"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
