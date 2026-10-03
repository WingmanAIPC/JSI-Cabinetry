import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Check,
  ChevronRight,
  Inbox,
  Navigation,
  NotebookPen,
  Phone,
  SquareKanban,
  Truck,
  WandSparkles,
  Wrench,
} from "lucide-react";
import { WeeklyBars } from "@/components/rep/charts";
import {
  Card,
  Eyebrow,
  Meter,
  SectionHeading,
  StatTile,
  TonePill,
  toneIcons,
  toneStyles,
} from "@/components/rep/ui";
import { getOverview, getViewer } from "@/lib/rep/data";
import { clock, directionsHref, money, telHref } from "@/lib/rep/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Today" };

const quickActions = [
  { href: "/rep/accounts", label: "Log a visit", icon: NotebookPen },
  { href: "/rep/tools#estimator", label: "Quick estimate", icon: Calculator },
  { href: "/rep/service#new-claim", label: "File a claim", icon: Wrench },
  { href: "/rep/leads", label: "Route leads", icon: Inbox },
  { href: "/visualizer", label: "Render a kitchen", icon: WandSparkles },
];

export default async function TodayPage() {
  const [overview, viewer] = await Promise.all([getOverview(), getViewer()]);
  const { ytd, month, kpis } = overview;
  const firstName = viewer.name?.split(" ")[0];
  const ahead = ytd.aheadPts >= 0;
  const remaining = overview.stops.filter((stop) => !stop.done).length;
  const nextStop = overview.stops.find((stop) => !stop.done);
  const fullWeeks = overview.weeks.filter((week) => !week.current);
  const lastWeek = fullWeeks.at(-1)?.value ?? 0;
  const average = fullWeeks.length
    ? fullWeeks.reduce((sum, week) => sum + week.value, 0) / fullWeeks.length
    : 0;

  return (
    <div className="space-y-4 pt-4 lg:space-y-6 lg:pt-8">
      <section className="rep-rise relative isolate overflow-hidden rounded-[28px] bg-navy text-ivory shadow-[0_28px_60px_-28px_rgba(11,31,58,0.75)]">
        <Image
          src="/images/home/essex.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 900px, 100vw"
          className="-z-20 object-cover opacity-45"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy via-navy/92 to-navy/55" />
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:p-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ivory/55">
              {overview.dateLabel} · {overview.scopeLabel}
            </p>
            <h1 className="mt-2 font-heading text-[1.9rem] leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              {overview.greeting}
              {firstName ? `, ${firstName}` : ""}.
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ivory/70">
              {nextStop
                ? `${remaining} ${remaining === 1 ? "stop" : "stops"} left today. Next up: ${nextStop.accountName} at ${clock(nextStop.time)}.`
                : "Every stop on today's route is done."}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-ivory/60">Sales, year to date</p>
            <p className="mt-1 text-[3.25rem] font-semibold leading-none tracking-tight">
              {money(ytd.sales)}
            </p>
            <div className="mt-4">
              <Meter
                inverted
                pct={ytd.pct}
                marker={ytd.pacePct}
                label="Year-to-date sales against annual plan"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-ivory/65">
              <span>
                {Math.round(ytd.pct)}% of {money(ytd.plan)} plan
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-ivory">
                <ArrowUpRight className={cn("size-3.5", !ahead && "rotate-90")} aria-hidden />
                {Math.abs(ytd.aheadPts).toFixed(1)} pts {ahead ? "ahead of" : "behind"} pace
              </span>
            </div>
          </div>
        </div>
        <div className="rep-scroll-x flex gap-2 overflow-x-auto border-t border-ivory/10 px-4 py-3 sm:px-6">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-ivory/10 px-4 text-[13px] font-semibold text-ivory backdrop-blur transition-colors duration-300 hover:bg-ivory hover:text-navy focus-visible:outline-2 focus-visible:outline-ivory"
            >
              <action.icon className="size-4" aria-hidden />
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatTile
          href="/rep/pipeline"
          icon={SquareKanban}
          label="Open pipeline"
          value={money(kpis.pipelineValue)}
          detail={`${kpis.pipelineCount} quotes in play`}
        />
        <StatTile
          href="/rep/orders"
          icon={Truck}
          label="Orders in flight"
          value={String(kpis.ordersInFlight)}
          detail={kpis.ordersBlocked ? `${kpis.ordersBlocked} held up` : "All moving"}
          tone={kpis.ordersBlocked ? "warn" : "good"}
        />
        <StatTile
          href="/rep/service"
          icon={Wrench}
          label="Open service"
          value={String(kpis.openClaims)}
          detail={kpis.openClaims ? `Oldest ${kpis.oldestClaimDays} days` : "Nothing open"}
          tone={kpis.oldestClaimDays >= 10 ? "warn" : "neutral"}
        />
        <StatTile
          href="/rep/leads"
          icon={Inbox}
          label="New leads"
          value={String(kpis.newLeads)}
          detail={kpis.newLeads ? "Waiting to be routed" : "Inbox clear"}
          tone={kpis.newLeads ? "info" : "good"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          <Card>
            <SectionHeading title="Today's route" count={overview.stops.length} />
            {overview.stops.length ? (
              <ol className="px-2 pb-2 pt-3">
                {overview.stops.map((stop, index) => (
                  <li key={stop.id} className="relative flex gap-3 px-3 py-3">
                    {index < overview.stops.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-[1.6rem] top-11 w-px bg-navy/10"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                        stop.done ? "bg-[#e5efe8] text-[#1f5137]" : "bg-navy text-ivory",
                      )}
                    >
                      {stop.done ? <Check className="size-3.5" aria-label="Done" /> : index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <Link
                          href={`/rep/accounts/${stop.accountId}`}
                          className={cn(
                            "font-semibold text-navy underline-offset-4 hover:underline",
                            stop.done && "text-navy/50",
                          )}
                        >
                          {stop.accountName}
                        </Link>
                        <span className="text-xs font-medium tabular-nums text-navy/55">
                          {clock(stop.time)} · {stop.minutes} min
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-navy/50">
                        {stop.kind} · {stop.place}
                        {viewer.role === "manager" ? ` · ${stop.repName}` : ""}
                      </p>
                      {stop.done ? null : (
                        <>
                          <p className="mt-2 text-sm leading-relaxed text-navy/75">{stop.purpose}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <a
                              href={telHref(stop.phone)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/15 bg-white px-3.5 text-xs font-semibold text-navy transition-colors hover:border-navy/40"
                            >
                              <Phone className="size-3.5" aria-hidden />
                              Call
                            </a>
                            <a
                              href={directionsHref(`${stop.accountName}, ${stop.place}`)}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/15 bg-white px-3.5 text-xs font-semibold text-navy transition-colors hover:border-navy/40"
                            >
                              <Navigation className="size-3.5" aria-hidden />
                              Directions
                            </a>
                            <Link
                              href={`/rep/accounts/${stop.accountId}#brief`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-3.5 text-xs font-semibold text-ivory transition-colors hover:bg-[#152a47]"
                            >
                              Visit brief
                              <ChevronRight className="size-3.5" aria-hidden />
                            </Link>
                          </div>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="px-5 pb-6 pt-3 text-sm text-navy/55">No stops scheduled today.</p>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg tracking-tight text-navy">Weekly shipments</h2>
                <p className="mt-0.5 text-xs text-navy/50">Last 12 weeks, dealer cost</p>
              </div>
              <dl className="flex gap-5 text-right">
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-navy/45">
                    Last week
                  </dt>
                  <dd className="text-base font-semibold text-navy">{money(lastWeek)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-navy/45">
                    Average
                  </dt>
                  <dd className="text-base font-semibold text-navy">{money(average)}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-6">
              <WeeklyBars weeks={overview.weeks} />
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-5 lg:space-y-6">
          <Card>
            <SectionHeading title="Needs attention" count={overview.alerts.length} />
            <ul className="px-2 pb-2 pt-2">
              {overview.alerts.map((alert) => {
                const Icon = toneIcons[alert.tone];
                return (
                  <li key={alert.id}>
                    <Link
                      href={alert.href}
                      className="group flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-navy/[0.04]"
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                          toneStyles[alert.tone],
                        )}
                      >
                        <Icon className="size-3.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-snug text-navy">
                          {alert.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-navy/55">
                          {alert.detail}
                        </span>
                      </span>
                      <ChevronRight
                        className="mt-1.5 size-4 shrink-0 text-navy/25 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-heading text-lg tracking-tight text-navy">This month</h2>
              <TonePill tone="neutral" icon={false}>
                {money(month.sales)} of {money(month.quota)}
              </TonePill>
            </div>
            <div className="mt-4">
              <Meter pct={month.pct} label="Month-to-date sales against monthly quota" />
            </div>
            <p className="mt-2 text-xs text-navy/55">
              {Math.round(month.pct)}% of this month&apos;s quota booked so far.
            </p>

            <div className="mt-6 border-t border-navy/[0.07] pt-5">
              <Eyebrow>Sales by product line, year to date</Eyebrow>
              <ul className="mt-4 space-y-3.5">
                {overview.mix.map((row) => (
                  <li key={row.series}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-navy">{row.series}</span>
                      <span className="tabular-nums text-navy/60">
                        <span className="font-semibold text-navy">{money(row.value)}</span> ·{" "}
                        {Math.round(row.pct)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-navy/[0.07]">
                      <div
                        className="h-full rounded-full bg-navy"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
