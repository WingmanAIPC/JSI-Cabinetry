import Link from "next/link";
import { Camera, Check, Clock, Package, TriangleAlert } from "lucide-react";
import { DoorThumb, TonePill } from "@/components/rep/ui";
import { money, shortDate } from "@/lib/rep/format";
import type { Claim, Order, OrderStatus, Quote, QuoteStage, Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

export const stageTone: Record<QuoteStage, Tone> = {
  Draft: "neutral",
  Sent: "info",
  Revising: "warn",
  "Verbal yes": "good",
  Won: "good",
  Lost: "neutral",
};

export const orderTone: Record<OrderStatus, Tone> = {
  Processing: "info",
  Picking: "info",
  Shipped: "good",
  Delivered: "good",
  Backorder: "warn",
  "Credit hold": "critical",
};

export const claimTone: Record<Claim["status"], Tone> = {
  New: "warn",
  "Parts ordered": "info",
  "In transit": "info",
  Resolved: "good",
};

function expiry(quote: Quote) {
  if (quote.stage === "Won" || quote.stage === "Lost") return null;
  if (quote.expiresInDays <= 0) return "Expires today";
  if (quote.expiresInDays === 1) return "Expires tomorrow";
  return `Expires in ${quote.expiresInDays} days`;
}

export function QuoteCard({ quote, showAccount = true }: { quote: Quote; showAccount?: boolean }) {
  const expires = expiry(quote);
  const urgent = expires !== null && quote.expiresInDays <= 3;
  return (
    <article className="flex gap-3.5 rounded-2xl border border-navy/[0.07] bg-white/70 p-3.5">
      <DoorThumb slug={quote.styleSlug} name={quote.styleName} className="w-11" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-sm font-semibold leading-snug text-navy">{quote.project}</p>
          <p className="shrink-0 text-sm font-semibold tabular-nums text-navy">
            {money(quote.value)}
          </p>
        </div>
        <p className="mt-0.5 truncate text-xs text-navy/55">
          {showAccount ? (
            <>
              <Link
                href={`/rep/accounts/${quote.accountId}`}
                className="underline-offset-4 hover:text-navy hover:underline"
              >
                {quote.accountName}
              </Link>
              {" · "}
            </>
          ) : null}
          {quote.styleName} · {quote.cabinets} cabinets
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <TonePill tone={stageTone[quote.stage]} icon={false}>
            {quote.stage}
          </TonePill>
          <span className="text-[11px] text-navy/45">
            {quote.id} · {quote.customer}
          </span>
          {expires ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-medium",
                urgent ? "text-[#774a09]" : "text-navy/45",
              )}
            >
              {urgent ? (
                <TriangleAlert className="size-3" aria-hidden />
              ) : (
                <Clock className="size-3" aria-hidden />
              )}
              {expires}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-navy/70">
          <span className="font-semibold text-navy/80">Next:</span> {quote.nextStep}
        </p>
      </div>
    </article>
  );
}

const TRACK = ["Processing", "Picking", "Shipped", "Delivered"] as const;

function trackIndex(status: OrderStatus) {
  if (status === "Credit hold") return 0;
  if (status === "Backorder") return 1;
  return TRACK.indexOf(status);
}

export function OrderCard({ order, showAccount = true }: { order: Order; showAccount?: boolean }) {
  const index = trackIndex(order.status);
  const blocked = order.status === "Backorder" || order.status === "Credit hold";
  const delivered = order.status === "Delivered";

  return (
    <article className="rounded-2xl border border-navy/[0.07] bg-white/70 p-4">
      <div className="flex items-start gap-3.5">
        <DoorThumb slug={order.styleSlug} name={order.styleName} className="w-11" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-sm font-semibold leading-snug text-navy">{order.project}</p>
            <TonePill tone={orderTone[order.status]}>{order.status}</TonePill>
          </div>
          <p className="mt-0.5 truncate text-xs text-navy/55">
            {showAccount ? (
              <>
                <Link
                  href={`/rep/accounts/${order.accountId}`}
                  className="underline-offset-4 hover:text-navy hover:underline"
                >
                  {order.accountName}
                </Link>
                {" · "}
              </>
            ) : null}
            {order.styleName}
          </p>
          <p className="mt-1 text-[11px] text-navy/45">
            {order.id} · PO {order.po} · {money(order.value)}
          </p>
        </div>
      </div>

      <ol
        className="mt-4 grid grid-cols-4 gap-1.5"
        aria-label={`Order progress: ${order.status}`}
      >
        {TRACK.map((step, position) => {
          const reached = position <= index;
          const stuck = blocked && position === index;
          return (
            <li key={step}>
              <span
                className={cn(
                  "block h-1.5 rounded-full",
                  stuck
                    ? order.status === "Credit hold"
                      ? "bg-[#c2473d]"
                      : "bg-[#c98a2b]"
                    : reached
                      ? "bg-navy"
                      : "bg-navy/10",
                )}
              />
              <span
                className={cn(
                  "mt-1.5 flex items-center gap-1 text-[10px] font-medium",
                  reached ? "text-navy" : "text-navy/35",
                )}
              >
                {reached && !stuck ? <Check className="size-2.5" aria-hidden /> : null}
                {step}
              </span>
            </li>
          );
        })}
      </ol>

      {order.issue ? (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#f6ebd3] px-3 py-2 text-xs leading-relaxed text-[#774a09]">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {order.issue}
        </p>
      ) : null}

      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-navy/55">
        <div className="flex gap-1">
          <dt>Placed</dt>
          <dd className="font-medium text-navy/80">{shortDate(order.placedAt)}</dd>
        </div>
        <div className="flex gap-1">
          <dt>{delivered ? "Delivered" : "ETA"}</dt>
          <dd className="font-medium text-navy/80">
            {order.status === "Credit hold" ? "On hold" : shortDate(order.eta)}
          </dd>
        </div>
        <div className="flex items-center gap-1">
          <Package className="size-3" aria-hidden />
          <dd className="font-medium text-navy/80">
            {order.pieces} pcs · {order.build}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>Via</dt>
          <dd className="font-medium text-navy/80">{order.carrier}</dd>
        </div>
      </dl>
    </article>
  );
}

export function ClaimCard({ claim, showAccount = true }: { claim: Claim; showAccount?: boolean }) {
  const aging = claim.status !== "Resolved" && claim.ageDays >= 10;
  return (
    <article className="rounded-2xl border border-navy/[0.07] bg-white/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-navy">{claim.item}</p>
          <p className="mt-0.5 truncate text-xs text-navy/55">
            {showAccount ? (
              <>
                <Link
                  href={`/rep/accounts/${claim.accountId}`}
                  className="underline-offset-4 hover:text-navy hover:underline"
                >
                  {claim.accountName}
                </Link>
                {" · "}
              </>
            ) : null}
            {claim.kind}
          </p>
        </div>
        <TonePill tone={claimTone[claim.status]}>{claim.status}</TonePill>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-navy/70">{claim.note}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-navy/45">
        <span>
          {claim.id} · order {claim.orderId}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 font-medium",
            aging && "text-[#774a09]",
          )}
        >
          {aging ? <TriangleAlert className="size-3" aria-hidden /> : null}
          {claim.ageDays === 0 ? "Opened today" : `Open ${claim.ageDays} days`}
        </span>
        {claim.photos ? (
          <span className="inline-flex items-center gap-1">
            <Camera className="size-3" aria-hidden />
            {claim.photos} {claim.photos === 1 ? "photo" : "photos"}
          </span>
        ) : null}
      </div>
    </article>
  );
}
