"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Navigation, Phone, Search } from "lucide-react";
import { TonePill, chipClass, chipState, fieldClass } from "@/components/rep/ui";
import { daysAgo, directionsHref, money, signedPct, telHref } from "@/lib/rep/format";
import type { AccountSummary, Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const healthTone: Record<AccountSummary["health"], Tone> = {
  Strong: "good",
  Steady: "neutral",
  "At risk": "critical",
};

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "risk", label: "At risk", test: (a: AccountSummary) => a.health === "At risk" },
  { id: "visit", label: "Due a visit", test: (a: AccountSummary) => (a.lastVisitDays ?? 999) >= 30 },
  { id: "credit", label: "Credit flags", test: (a: AccountSummary) => a.credit !== "Good" },
  { id: "open", label: "Open quotes", test: (a: AccountSummary) => a.openQuoteValue > 0 },
] as const;

export function AccountList({
  accounts,
  showRep,
  initialRep = null,
}: {
  accounts: AccountSummary[];
  showRep: boolean;
  /** A rep's name to start narrowed to. Managers only. */
  initialRep?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [rep, setRep] = useState<string | null>(initialRep);

  const reps = useMemo(
    () => (showRep ? [...new Set(accounts.map((account) => account.repName))].sort() : []),
    [accounts, showRep],
  );
  const book = useMemo(
    () => (rep ? accounts.filter((account) => account.repName === rep) : accounts),
    [accounts, rep],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
    return book.filter(
      (account) =>
        test(account) &&
        (!needle ||
          `${account.name} ${account.city} ${account.state} ${account.contactName}`
            .toLowerCase()
            .includes(needle)),
    );
  }, [book, filter, query]);

  return (
    <div>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-navy/40"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search dealers, towns, contacts"
          aria-label="Search accounts"
          className={cn(fieldClass, "rounded-full pl-11")}
        />
      </div>
      {reps.length > 1 ? (
        <div
          role="group"
          aria-label="Rep"
          className="rep-scroll-x -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          {[null, ...reps].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={rep === name}
              onClick={() => setRep(name)}
              className={cn(chipClass, "rep-press", chipState(rep === name))}
            >
              {name ?? "All reps"}
            </button>
          ))}
        </div>
      ) : null}
      <div className="rep-scroll-x -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cn(chipClass, chipState(filter === item.id))}
          >
            {item.label}
            <span className="text-[11px] opacity-60">{book.filter(item.test).length}</span>
          </button>
        ))}
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
        {visible.map((account, index) => (
          <li
            key={account.id}
            style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
            className="rep-rise rounded-3xl border border-navy/[0.07] bg-card shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)]"
          >
            <Link
              href={`/rep/accounts/${account.id}`}
              className="group block rounded-t-3xl px-5 pb-4 pt-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-heading text-lg leading-tight tracking-tight text-navy">
                    {account.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-navy/55">
                    {account.city}, {account.state} · {account.tier}
                    {showRep ? ` · ${account.repName}` : ""}
                  </p>
                </div>
                <ChevronRight
                  className="mt-1 size-4 shrink-0 text-navy/25 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <TonePill tone={healthTone[account.health]}>{account.health}</TonePill>
                {account.credit !== "Good" ? (
                  <TonePill tone={account.credit === "Hold" ? "critical" : "warn"}>
                    Credit {account.credit.toLowerCase()}
                  </TonePill>
                ) : null}
                {account.openClaims ? (
                  <TonePill tone="info" icon={false}>
                    {account.openClaims} open {account.openClaims === 1 ? "claim" : "claims"}
                  </TonePill>
                ) : null}
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-navy/[0.07] pt-4">
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-navy/45">
                    YTD
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-semibold text-navy">
                    {money(account.ytdSales)}
                  </dd>
                  <dd className="text-[11px] text-navy/55">
                    {account.priorYtdSales ? `${signedPct(account.changePct)} vs LY` : "New this year"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-navy/45">
                    Open quotes
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-semibold text-navy">
                    {account.openQuoteValue ? money(account.openQuoteValue) : "—"}
                  </dd>
                  <dd className="text-[11px] text-navy/55">
                    {account.openOrders} {account.openOrders === 1 ? "order" : "orders"} in flight
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-navy/45">
                    Last visit
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-semibold text-navy">
                    {account.lastVisitDays === null ? "—" : `${account.lastVisitDays}d`}
                  </dd>
                  <dd className="text-[11px] text-navy/55">{daysAgo(account.lastVisitDays)}</dd>
                </div>
              </dl>
            </Link>
            <div className="flex items-center gap-2 border-t border-navy/[0.07] px-4 py-2.5">
              <span className="min-w-0 flex-1 truncate pl-1 text-xs text-navy/60">
                {account.contactName}
              </span>
              <a
                href={telHref(account.contactPhone)}
                aria-label={`Call ${account.contactName}`}
                className="flex size-9 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition-colors hover:border-navy/40"
              >
                <Phone className="size-4" aria-hidden />
              </a>
              <a
                href={directionsHref(`${account.name}, ${account.city}, ${account.state}`)}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Directions to ${account.name}`}
                className="flex size-9 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition-colors hover:border-navy/40"
              >
                <Navigation className="size-4" aria-hidden />
              </a>
            </div>
          </li>
        ))}
      </ul>
      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-navy/55">No accounts match that search.</p>
      ) : null}
    </div>
  );
}
