import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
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
import { AlertList } from "@/components/rep/alert-list";
import { WeeklyBars } from "@/components/rep/charts";
import { CountUp } from "@/components/rep/motion";
import {
  Avatar,
  Card,
  Eyebrow,
  Meter,
  ProgressRing,
  SectionHeading,
  StatTile,
  TonePill,
} from "@/components/rep/ui";
import { clock, directionsHref, initials, money, telHref } from "@/lib/rep/format";
import type { Overview, Stop, Team } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

// The building blocks of the two home screens: a rep's day and a manager's
// team. Both lead with one figure, then the things that need a person.

function Pace({ aheadPts, className }: { aheadPts: number; className?: string }) {
  const ahead = aheadPts >= 0;
  const Icon = ahead ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("inline-flex items-center gap-1 font-semibold", className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {Math.abs(aheadPts).toFixed(1)} pts {ahead ? "ahead of" : "behind"} pace
    </span>
  );
}

export function HomeHero({
  overview,
  firstName,
  summary,
  monthLabel,
}: {
  overview: Overview;
  firstName: string | undefined;
  summary: string;
  monthLabel: string;
}) {
  const { ytd, month } = overview;
  return (
    <section className="relative isolate overflow-hidden rounded-[28px] bg-navy text-ivory shadow-[0_28px_60px_-28px_rgba(11,31,58,0.75)]">
      <Image
        src="/images/home/essex.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 900px, 100vw"
        className="-z-20 object-cover opacity-40"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy via-navy/92 to-navy/60" />
      <div className="grid grid-cols-1 gap-7 p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-10 lg:p-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ivory/55">
            {overview.dateLabel} · {overview.scopeLabel}
          </p>
          <h1 className="mt-2 font-heading text-[2rem] leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {overview.greeting}
            {firstName ? `, ${firstName}` : ""}.
          </h1>
          <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-ivory/70">{summary}</p>
        </div>
        <div className="flex items-center gap-5">
          <ProgressRing
            pct={ytd.pct}
            marker={ytd.pacePct}
            label="Year-to-date sales against annual plan"
          >
            <CountUp
              value={ytd.pct}
              format="percent"
              className="text-[1.35rem] font-semibold leading-none tracking-tight"
            />
            <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ivory/55">
              of plan
            </span>
          </ProgressRing>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ivory/60">Sales, year to date</p>
            <p className="mt-1 text-[2.6rem] font-semibold leading-none tracking-tight">
              <CountUp value={ytd.sales} />
            </p>
            <p className="mt-2 text-xs text-ivory/65">
              of {money(ytd.plan)} plan
              <span className="mx-1.5 text-ivory/30">·</span>
              <Pace aheadPts={ytd.aheadPts} className="text-ivory" />
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-ivory/10 px-6 py-4 sm:px-8 lg:px-10">
        <div className="flex items-baseline justify-between gap-4 text-xs">
          <span className="font-medium text-ivory/60">{monthLabel} so far</span>
          <span className="tabular-nums text-ivory/65">
            <span className="font-semibold text-ivory">{money(month.sales)}</span> of{" "}
            {money(month.quota)} quota
          </span>
        </div>
        <Meter
          inverted
          pct={month.pct}
          label="Month-to-date sales against monthly quota"
          className="mt-2.5 h-1.5"
        />
      </div>
    </section>
  );
}

const pillButton =
  "rep-press inline-flex h-11 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export function UpNext({ stops, className }: { stops: Stop[]; className?: string }) {
  const next = stops.find((stop) => !stop.done);
  const done = stops.filter((stop) => stop.done).length;

  if (!next) {
    return (
      <Card className={cn("flex items-start gap-4 p-5", className)}>
        <span className="rep-pop flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e5efe8] text-[#1f5137]">
          <Check className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <Eyebrow>{stops.length ? "Route complete" : "Open day"}</Eyebrow>
          <h2 className="mt-1 font-heading text-xl leading-tight tracking-tight text-navy">
            {stops.length
              ? `All ${stops.length} stops are done`
              : "Nothing on the route today"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-navy/60">
            {stops.length
              ? "Log your visit notes while they're fresh."
              : "A good day to see the dealers who are due a visit."}
          </p>
          <Link href="/rep/accounts" className={cn(pillButton, "mt-4 bg-navy px-5 text-ivory hover:bg-[#152a47]")}>
            <NotebookPen className="size-4" aria-hidden />
            {stops.length ? "Log a visit" : "See who's due"}
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn("p-5 sm:p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/55">
          <span className="relative flex size-2">
            <span className="rep-ping absolute inset-0 rounded-full bg-[#2f7d57] opacity-0" />
            <span className="relative size-2 rounded-full bg-[#2f7d57]" />
          </span>
          {next.live ? "Happening now" : "Up next"} · {clock(next.time)}
        </p>
        <span className="text-xs font-medium tabular-nums text-navy/45">
          Stop {done + 1} of {stops.length}
        </span>
      </div>
      <h2 className="mt-3 font-heading text-[1.6rem] leading-tight tracking-tight text-navy">
        <Link
          href={`/rep/accounts/${next.accountId}`}
          className="underline-offset-4 hover:underline"
        >
          {next.accountName}
        </Link>
      </h2>
      <p className="mt-1 text-xs text-navy/55">
        {next.kind} · {next.place} · {next.minutes} min
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-navy/80">{next.purpose}</p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <a
          href={telHref(next.phone)}
          className={cn(pillButton, "border border-navy/15 bg-white text-navy hover:border-navy/40")}
        >
          <Phone className="size-4" aria-hidden />
          Call
        </a>
        <a
          href={directionsHref(`${next.accountName}, ${next.place}`)}
          target="_blank"
          rel="noreferrer noopener"
          className={cn(pillButton, "border border-navy/15 bg-white text-navy hover:border-navy/40")}
        >
          <Navigation className="size-4" aria-hidden />
          Directions
        </a>
        <Link
          href={`/rep/accounts/${next.accountId}#brief`}
          className={cn(pillButton, "bg-navy text-ivory hover:bg-[#152a47]")}
        >
          Brief
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
    </Card>
  );
}

const quickActions = [
  { href: "/rep/accounts", label: "Log a visit", icon: NotebookPen },
  { href: "/rep/tools#estimator", label: "Estimate", icon: Calculator },
  { href: "/rep/service#new-claim", label: "File a claim", icon: Wrench },
  { href: "/visualizer", label: "Render a kitchen", icon: WandSparkles },
];

export function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-4 gap-2 sm:gap-3">
      {quickActions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className="rep-press group flex flex-col items-center gap-2 rounded-3xl border border-navy/[0.07] bg-card px-1 py-3.5 text-center shadow-[0_1px_2px_rgba(11,31,58,0.04),0_14px_30px_-22px_rgba(11,31,58,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:flex-row sm:justify-center sm:gap-3 sm:px-4"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-navy text-ivory transition-transform duration-500 ease-out group-hover:scale-105">
            <action.icon className="size-[18px]" aria-hidden />
          </span>
          <span className="text-[11px] font-semibold leading-tight text-navy sm:text-[13px]">
            {action.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}

export function NeedsYou({
  overview,
  title,
  showRep = false,
  className,
}: {
  overview: Overview;
  title: string;
  showRep?: boolean;
  className?: string;
}) {
  return (
    <Card className={className}>
      <SectionHeading title={title} count={overview.alerts.length} />
      {overview.alerts.length ? (
        <AlertList alerts={overview.alerts} showRep={showRep} initial={showRep ? 4 : 3} />
      ) : (
        <p className="px-5 pb-6 pt-3 text-sm text-navy/55">
          Nothing right now. Orders are moving and every quote has room to run.
        </p>
      )}
    </Card>
  );
}

export function RouteCard({
  stops,
  showRep = false,
  className,
}: {
  stops: Stop[];
  showRep?: boolean;
  className?: string;
}) {
  const nextId = stops.find((stop) => !stop.done)?.id;
  return (
    <Card className={className}>
      <SectionHeading title={showRep ? "In the field today" : "Today's route"} count={stops.length} />
      {stops.length ? (
        <ol className="px-2 pb-3 pt-3">
          {stops.map((stop, index) => {
            const next = stop.id === nextId && !showRep;
            return (
              <li key={stop.id} className="relative">
                {index < stops.length - 1 ? (
                  <span aria-hidden className="absolute bottom-0 left-[1.6rem] top-10 w-px bg-navy/10" />
                ) : null}
                <Link
                  href={`/rep/accounts/${stop.accountId}`}
                  className={cn(
                    "rep-press relative flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-navy/[0.04] focus-visible:outline-2 focus-visible:outline-navy",
                    next && "bg-navy/[0.045]",
                  )}
                >
                  <span
                    className={cn(
                      "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      stop.done ? "bg-[#e5efe8] text-[#1f5137]" : "bg-navy text-ivory",
                    )}
                  >
                    {stop.done ? <Check className="size-3.5" aria-label="Done" /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-sm font-semibold",
                        stop.done ? "text-navy/50" : "text-navy",
                      )}
                    >
                      {stop.accountName}
                    </span>
                    <span className="block truncate text-xs text-navy/50">
                      {stop.kind} · {showRep ? stop.repName : stop.place}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span
                      className={cn(
                        "block text-xs font-medium tabular-nums",
                        stop.done ? "text-navy/45" : "text-navy/70",
                      )}
                    >
                      {clock(stop.time)}
                    </span>
                    {next ? (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1f5137]">
                        {stop.live ? "Now" : "Next"}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="px-5 pb-6 pt-3 text-sm text-navy/55">No stops scheduled today.</p>
      )}
    </Card>
  );
}

export function KpiTiles({ overview, className }: { overview: Overview; className?: string }) {
  const { kpis } = overview;
  return (
    <div className={cn("grid grid-cols-2 gap-3 lg:gap-4", className)}>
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
  );
}

export function ShipmentsCard({ overview, className }: { overview: Overview; className?: string }) {
  const fullWeeks = overview.weeks.filter((week) => !week.current);
  const lastWeek = fullWeeks.at(-1)?.value ?? 0;
  const average = fullWeeks.length
    ? fullWeeks.reduce((sum, week) => sum + week.value, 0) / fullWeeks.length
    : 0;
  return (
    <Card className={cn("p-5", className)}>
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
  );
}

export function MixCard({ overview, className }: { overview: Overview; className?: string }) {
  return (
    <Card className={cn("p-5", className)}>
      <h2 className="font-heading text-lg tracking-tight text-navy">Product mix</h2>
      <p className="mt-0.5 text-xs text-navy/50">Share of sales by line, year to date</p>
      <ul className="mt-5 space-y-4">
        {overview.mix.map((row, index) => (
          <li key={row.series}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium text-navy">{row.series}</span>
              <span className="tabular-nums text-navy/60">
                <span className="font-semibold text-navy">{money(row.value)}</span> ·{" "}
                {Math.round(row.pct)}%
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy/[0.07]">
              <div
                className="rep-fill h-full rounded-full bg-navy"
                style={
                  { width: `${row.pct}%`, "--delay": `${0.35 + index * 0.1}s` } as React.CSSProperties
                }
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function TeamBoard({ team, className }: { team: Team; className?: string }) {
  return (
    <Card className={className}>
      <SectionHeading title="Team" count={team.reps.length} href="/rep/accounts" action="All accounts" />
      <p className="px-5 pt-1 text-xs text-navy/50">
        Ranked by pace against plan, year to date. The tick marks where plan sits today.
      </p>
      <ol className="px-2 pb-2 pt-2">
        {team.reps.map((rep, index) => {
          const ahead = rep.aheadPts >= 0;
          return (
            <li key={rep.id} className="border-b border-navy/[0.06] last:border-b-0">
              <Link
                href={`/rep/accounts?rep=${rep.id}`}
                className="rep-press group block rounded-2xl px-3 py-4 hover:bg-navy/[0.035] focus-visible:outline-2 focus-visible:outline-navy"
              >
                <div className="flex items-center gap-3">
                  <span className="relative shrink-0">
                    <Avatar label={initials(rep.name)} className="size-10" />
                    <span className="absolute -left-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full bg-card text-[10px] font-semibold tabular-nums text-navy/60 ring-1 ring-navy/10">
                      {index + 1}
                      <span className="sr-only"> of {team.reps.length} by pace</span>
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-navy">{rep.name}</p>
                    <p className="truncate text-xs text-navy/55">
                      {rep.territory} · {rep.dealers} dealers
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[15px] font-semibold tabular-nums text-navy">
                      {money(rep.ytdSales)}
                    </p>
                    <p
                      className={cn(
                        "inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums",
                        ahead ? "text-[#1f5137]" : "text-[#962a22]",
                      )}
                    >
                      {ahead ? (
                        <ArrowUpRight className="size-3" aria-hidden />
                      ) : (
                        <ArrowDownRight className="size-3" aria-hidden />
                      )}
                      {Math.abs(rep.aheadPts).toFixed(1)} pts {ahead ? "ahead" : "behind"}
                    </p>
                  </div>
                  <ChevronRight
                    className="hidden size-4 shrink-0 text-navy/25 transition-transform duration-300 group-hover:translate-x-0.5 sm:block"
                    aria-hidden
                  />
                </div>
                <div className="mt-3.5">
                  <Meter
                    pct={rep.pct}
                    marker={team.pacePct}
                    label={`${rep.name}: year-to-date sales against annual plan`}
                    className="h-1.5"
                  />
                  <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-navy/55">
                    <span>{Math.round(rep.pct)}% of plan</span>
                    <span>{money(rep.pipelineValue)} pipeline</span>
                    {rep.stopsTotal ? (
                      <span>
                        {rep.stopsDone}/{rep.stopsTotal} stops today
                      </span>
                    ) : null}
                  </p>
                  {rep.flags.length ? (
                    <p className="mt-2.5 flex flex-wrap gap-1.5">
                      {rep.flags.slice(0, 3).map((flag) => (
                        <TonePill key={flag.label} tone={flag.tone}>
                          {flag.label}
                        </TonePill>
                      ))}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
