import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Navigation, Phone } from "lucide-react";
import { ClaimCard, OrderCard, QuoteCard } from "@/components/rep/rows";
import {
  Card,
  DoorThumb,
  Eyebrow,
  SectionHeading,
  TonePill,
  toneIcons,
  toneStyles,
} from "@/components/rep/ui";
import { VisitLog } from "@/components/rep/visit-log";
import { getAccount } from "@/lib/rep/data";
import { daysAgo, directionsHref, money, signedPct, telHref } from "@/lib/rep/format";
import type { Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

export async function generateMetadata(
  props: PageProps<"/rep/accounts/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const account = await getAccount(id);
  return { title: account?.name ?? "Account" };
}

const healthTone: Record<string, Tone> = { Strong: "good", Steady: "neutral", "At risk": "critical" };
const displayTone: Record<string, Tone> = { Current: "good", Dated: "warn", Damaged: "critical" };

export default async function AccountPage(props: PageProps<"/rep/accounts/[id]">) {
  const { id } = await props.params;
  const account = await getAccount(id);
  if (!account) notFound();

  const openQuotes = account.quotes.filter((quote) => quote.stage !== "Won" && quote.stage !== "Lost");
  const openClaims = account.claims.filter((claim) => claim.status !== "Resolved");
  const actionClass =
    "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-navy/15 bg-white text-sm font-semibold text-navy transition-colors hover:border-navy/40 sm:flex-none sm:px-5";

  return (
    <div className="pt-4 lg:pt-8">
      <Link
        href="/rep/accounts"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy/55 transition-colors hover:text-navy"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All accounts
      </Link>

      <header className="mt-3">
        <Eyebrow>
          {account.territory} · {account.tier} dealer since {account.since}
        </Eyebrow>
        <h1 className="mt-1.5 font-heading text-[1.75rem] leading-tight tracking-tight text-navy lg:text-4xl">
          {account.name}
        </h1>
        <p className="mt-1 text-sm text-navy/60">
          {account.city}, {account.state} {account.zip} · Quotes in {account.software}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <TonePill tone={healthTone[account.health]}>{account.health}</TonePill>
          <TonePill
            tone={account.credit === "Good" ? "good" : account.credit === "Hold" ? "critical" : "warn"}
          >
            Credit {account.credit.toLowerCase()}
          </TonePill>
        </div>
        <div className="mt-5 flex gap-2">
          <a href={telHref(account.contactPhone)} className={actionClass}>
            <Phone className="size-4" aria-hidden />
            Call
          </a>
          <a href={`mailto:${account.contactEmail}`} className={actionClass}>
            <Mail className="size-4" aria-hidden />
            Email
          </a>
          <a
            href={directionsHref(`${account.name}, ${account.city}, ${account.state}`)}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(actionClass, "border-navy bg-navy text-ivory hover:bg-[#152a47]")}
          >
            <Navigation className="size-4" aria-hidden />
            Directions
          </a>
        </div>
      </header>

      <Card className="mt-6 overflow-hidden">
        <dl className="grid grid-cols-2 gap-px bg-navy/[0.07] lg:grid-cols-4">
          {[
            {
              label: "Purchases, year to date",
              value: money(account.ytdSales),
              detail: account.priorYtdSales
                ? `${signedPct(account.changePct)} vs last year`
                : "First year with JSI",
            },
            {
              label: "Open quotes",
              value: account.openQuoteValue ? money(account.openQuoteValue) : "—",
              detail: `${openQuotes.length} in play`,
            },
            {
              label: "Orders in flight",
              value: String(account.openOrders),
              detail: openClaims.length
                ? `${openClaims.length} open service ${openClaims.length === 1 ? "claim" : "claims"}`
                : "No open service",
            },
            {
              label: "Last visit",
              value: account.lastVisitDays === null ? "—" : `${account.lastVisitDays}d`,
              detail: daysAgo(account.lastVisitDays),
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-card p-4 sm:p-5">
              <dt className="text-xs text-navy/55">{stat.label}</dt>
              <dd className="mt-1.5 text-2xl font-semibold tracking-tight text-navy">{stat.value}</dd>
              <dd className="mt-0.5 text-xs text-navy/55">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          <Card id="brief" className="scroll-mt-24">
            <SectionHeading title="Visit brief" />
            <p className="px-5 pt-1 text-xs text-navy/50">
              Assembled from this account&apos;s orders, quotes, claims and displays.
            </p>
            <ul className="space-y-2.5 px-5 pb-5 pt-4">
              {account.brief.map((point) => {
                const Icon = toneIcons[point.tone];
                return (
                  <li key={point.text} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                        toneStyles[point.tone],
                      )}
                    >
                      <Icon className="size-3" aria-hidden />
                    </span>
                    <p className="text-sm leading-relaxed text-navy/80">{point.text}</p>
                  </li>
                );
              })}
            </ul>
          </Card>

          {openQuotes.length ? (
            <Card>
              <SectionHeading title="Open quotes" count={openQuotes.length} href="/rep/pipeline" action="Pipeline" />
              <div className="space-y-2.5 p-4 pt-3">
                {openQuotes.map((quote) => (
                  <QuoteCard key={quote.id} quote={quote} showAccount={false} />
                ))}
              </div>
            </Card>
          ) : null}

          {account.orders.length ? (
            <Card>
              <SectionHeading title="Orders" count={account.orders.length} href="/rep/orders" action="All orders" />
              <div className="space-y-2.5 p-4 pt-3">
                {account.orders.map((order) => (
                  <OrderCard key={order.id} order={order} showAccount={false} />
                ))}
              </div>
            </Card>
          ) : null}

          {openClaims.length ? (
            <Card>
              <SectionHeading title="Open service" count={openClaims.length} href="/rep/service" action="Service" />
              <div className="space-y-2.5 p-4 pt-3">
                {openClaims.map((claim) => (
                  <ClaimCard key={claim.id} claim={claim} showAccount={false} />
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4 lg:col-span-5 lg:space-y-6">
          <Card className="p-5">
            <Eyebrow>Primary contact</Eyebrow>
            <p className="mt-2 text-sm font-semibold text-navy">{account.contactName}</p>
            <p className="text-xs text-navy/55">
              {account.contactRole} · {account.contactPhone}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-navy/75">{account.notes}</p>
          </Card>

          <Card>
            <SectionHeading title="On the showroom floor" count={account.displays.length} />
            {account.displays.length ? (
              <ul className="space-y-1 px-3 pb-3 pt-2">
                {account.displays.map((display) => (
                  <li key={display.styleSlug} className="flex items-center gap-3 rounded-2xl px-2 py-2">
                    <DoorThumb slug={display.styleSlug} name={display.styleName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">{display.styleName}</p>
                      <p className="text-xs text-navy/55">Installed {display.installed}</p>
                    </div>
                    <TonePill tone={displayTone[display.condition]}>{display.condition}</TonePill>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 pb-5 pt-2 text-sm text-navy/55">
                No JSI display yet. A first display is the fastest way to grow this account.
              </p>
            )}
          </Card>

          <Card>
            <SectionHeading title="Visits" />
            <VisitLog accountId={account.id} visits={account.visits} />
          </Card>
        </div>
      </div>
    </div>
  );
}
