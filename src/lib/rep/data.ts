import "server-only";
import { cache } from "react";
import { catalog } from "@/data/catalog";
import * as fx from "@/lib/rep/fixtures";
import { TERRITORY_TZ, money } from "@/lib/rep/format";
import { requireRep } from "@/lib/rep/session";
import type {
  AccountDetail,
  AccountSummary,
  Alert,
  BriefPoint,
  Claim,
  Health,
  Lead,
  Order,
  Overview,
  Quote,
  Stop,
  Team,
  TeamRep,
  Toolkit,
  TourFacts,
  Visit,
} from "@/lib/rep/types";
import { supabaseConfigured } from "@/lib/supabase/cookies";
import { createClient } from "@/lib/supabase/server";

// Data access layer for the rep dashboard. Every exported function resolves
// the caller's session first and filters to the territories that session may
// see; nothing here takes a rep or territory id from the request.

const DAY = 86_400_000;
const OPEN_STAGES = new Set(["Draft", "Sent", "Revising", "Verbal yes"]);
const IN_FLIGHT = new Set(["Processing", "Picking", "Shipped", "Backorder", "Credit hold"]);

const scope = cache(async () => {
  const session = await requireRep();
  const reps =
    session.role === "manager" ? fx.reps : fx.reps.filter((rep) => rep.id === session.repId);
  const repIds = new Set(reps.map((rep) => rep.id));
  const territoryIds = new Set(reps.map((rep) => rep.territoryId));
  const accounts = fx.accounts.filter((account) => repIds.has(account.repId));
  return {
    session,
    reps,
    repIds,
    territoryIds,
    accounts,
    accountIds: new Set(accounts.map((account) => account.id)),
  };
});

function at(offsetDays: number) {
  return new Date(Date.now() + offsetDays * DAY).toISOString();
}

function easternParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TERRITORY_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    weekday: "short",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  const hour = Number(get("hour")) % 24;
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const daysInMonth = new Date(year, month, 0).getDate();
  const dayOfYear = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / DAY);
  return {
    hour,
    minutes: hour * 60 + Number(get("minute")),
    weekday,
    monthElapsed: day / daysInMonth,
    yearElapsed: dayOfYear / 365,
  };
}

function styleName(slug: string | null) {
  if (!slug) return "";
  return catalog.find((style) => style.slug === slug)?.name ?? slug;
}

function repOf(id: string) {
  return fx.reps.find((rep) => rep.id === id);
}

function territoryOf(repId: string) {
  const rep = repOf(repId);
  return fx.territories.find((territory) => territory.id === rep?.territoryId);
}

function health(account: fx.FxAccount): Health {
  const change = account.priorRun ? (account.run - account.priorRun) / account.priorRun : 1;
  if (account.credit === "Hold" || change <= -0.2) return "At risk";
  if (account.credit === "Good" && change >= 0.05) return "Strong";
  return "Steady";
}

function toQuote(row: fx.FxQuote, accountName: string): Quote {
  const [id, accountId, project, customer, slug, value, stage, cabinets, createdDaysAgo, expiresInDays, nextStep] = row;
  return {
    id,
    accountId,
    accountName,
    project,
    customer,
    styleSlug: slug,
    styleName: styleName(slug),
    value,
    stage,
    cabinets,
    createdAt: at(-createdDaysAgo),
    expiresAt: at(expiresInDays),
    expiresInDays,
    nextStep,
  };
}

function toOrder(row: fx.FxOrder, accountName: string, warehouse: string): Order {
  const [id, accountId, po, project, slug, value, pieces, build, status, placedDaysAgo, etaInDays, carrier, issue] = row;
  return {
    id,
    accountId,
    accountName,
    po,
    project,
    styleSlug: slug,
    styleName: styleName(slug),
    value,
    pieces,
    build,
    status,
    warehouse,
    placedAt: at(-placedDaysAgo),
    eta: at(etaInDays),
    carrier,
    issue,
  };
}

function toClaim(row: fx.FxClaim, accountName: string): Claim {
  const [id, accountId, orderId, kind, item, status, openedDaysAgo, photos, note] = row;
  return {
    id,
    accountId,
    accountName,
    orderId,
    kind,
    item,
    status,
    openedAt: at(-openedDaysAgo),
    ageDays: openedDaysAgo,
    photos,
    note,
  };
}

async function scoped() {
  const s = await scope();
  const { yearElapsed } = easternParts();
  const nameOf = (id: string) => s.accounts.find((account) => account.id === id)?.name ?? "";
  const quotes = fx.quotes
    .filter((row) => s.accountIds.has(row[1]))
    .map((row) => toQuote(row, nameOf(row[1])));
  const orders = fx.orders
    .filter((row) => s.accountIds.has(row[1]))
    .map((row) => {
      const account = s.accounts.find((item) => item.id === row[1])!;
      return toOrder(row, account.name, territoryOf(account.repId)?.warehouse ?? "");
    });
  const claims = fx.claims
    .filter((row) => s.accountIds.has(row[1]))
    .map((row) => toClaim(row, nameOf(row[1])));

  const summaries: AccountSummary[] = s.accounts.map((account) => {
    const rep = repOf(account.repId);
    const prior = account.priorRun * yearElapsed;
    return {
      id: account.id,
      name: account.name,
      city: account.city,
      state: account.state,
      tier: account.tier,
      health: health(account),
      credit: account.credit,
      repName: rep?.name ?? "",
      territory: territoryOf(account.repId)?.name ?? "",
      ytdSales: Math.round(account.run * yearElapsed),
      priorYtdSales: Math.round(prior),
      changePct: account.priorRun
        ? ((account.run - account.priorRun) / account.priorRun) * 100
        : 0,
      openQuoteValue: quotes
        .filter((quote) => quote.accountId === account.id && OPEN_STAGES.has(quote.stage))
        .reduce((sum, quote) => sum + quote.value, 0),
      openOrders: orders.filter(
        (order) => order.accountId === account.id && IN_FLIGHT.has(order.status),
      ).length,
      openClaims: claims.filter(
        (claim) => claim.accountId === account.id && claim.status !== "Resolved",
      ).length,
      lastVisitDays: account.lastVisitDays,
      contactName: account.contact[0],
      contactPhone: account.contact[2],
    };
  });

  return { ...s, quotes, orders, claims, summaries };
}

export async function getViewer() {
  const { session, reps } = await scope();
  const own = reps.length === 1 ? reps[0] : null;
  const name = session.name ?? own?.name ?? null;
  const territory = own
    ? (fx.territories.find((item) => item.id === own.territoryId)?.name ?? "")
    : "All territories";
  return {
    name,
    email: session.email,
    role: session.role,
    title: session.role === "manager" ? "Regional Sales Manager" : (own?.title ?? "Sales"),
    territory,
    states: own
      ? (fx.territories.find((item) => item.id === own.territoryId)?.states ?? "")
      : `${fx.territories.length} territories · ${fx.reps.length} reps`,
    preview: session.preview,
    mfa: session.mfa,
    lastSignInAt: session.lastSignInAt,
  };
}

// The verified authenticator on the caller's own account, if there is one.
export async function getSecondFactor() {
  const { session } = await scope();
  if (session.preview || !supabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.mfa.listFactors();
  const factor = data?.totp?.[0];
  return factor ? { id: factor.id, addedAt: factor.created_at } : null;
}

export async function listAccounts() {
  const { summaries } = await scoped();
  return [...summaries].sort((a, b) => b.ytdSales - a.ytdSales);
}

export async function listQuotes() {
  const { quotes } = await scoped();
  return quotes;
}

export async function listOrders() {
  const { orders } = await scoped();
  return orders;
}

export async function listClaims() {
  const { claims } = await scoped();
  return [...claims].sort((a, b) => a.ageDays - b.ageDays);
}

type LiveLeadRow = {
  id: string;
  type: string | null;
  first_name: string | null;
  last_name: string | null;
  zip: string | null;
  city: string | null;
  state: string | null;
  company: string | null;
  message: string | null;
  created_at: string;
  session_id: string | null;
  dealers: { name: string } | { name: string }[] | null;
};

// Inquiries submitted through the public site. Readable only by managers
// (the database's admin row-level policy), so reps never trigger this query.
const liveLeads = cache(async (): Promise<Lead[]> => {
  if (!supabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("leads")
      .select(
        "id, type, first_name, last_name, zip, city, state, company, message, created_at, session_id, dealers(name)",
      )
      .order("created_at", { ascending: false })
      .limit(8);
    if (error || !data) return [];
    return (data as LiveLeadRow[]).map((row) => {
      const dealer = Array.isArray(row.dealers) ? row.dealers[0] : row.dealers;
      const last = row.last_name?.trim();
      const place = [row.city, row.state].filter(Boolean).join(", ");
      return {
        id: `live-${row.id}`,
        name:
          [row.first_name?.trim(), last ? `${last[0]}.` : ""].filter(Boolean).join(" ") ||
          "Website visitor",
        place: place || (row.zip ? `ZIP ${row.zip}` : "Location not given"),
        zip: row.zip ?? "",
        source: row.session_id
          ? "Visualizer"
          : row.type === "homeowner"
            ? "Find a dealer"
            : "Contact form",
        styleName: null,
        styleSlug: null,
        receivedAt: row.created_at,
        ageHours: Math.max(0, (Date.now() - new Date(row.created_at).getTime()) / 3_600_000),
        status: dealer ? "Routed" : "New",
        accountId: null,
        accountName: dealer?.name ?? null,
        note: [row.type === "dealer_inquiry" && row.company ? `Dealer inquiry — ${row.company}.` : "", row.message ?? ""]
          .join(" ")
          .trim()
          .slice(0, 220),
        live: true,
      };
    });
  } catch {
    return [];
  }
});

function sampleLeads(territoryIds: Set<string>, nameOf: (id: string) => string): Lead[] {
  return fx.leads
    .filter((row) => territoryIds.has(row[1]))
    .map(([id, , name, city, state, zip, source, slug, ageHours, status, accountId, note]) => ({
      id,
      name,
      place: `${city}, ${state}`,
      zip,
      source,
      styleName: slug ? styleName(slug) : null,
      styleSlug: slug,
      receivedAt: new Date(Date.now() - ageHours * 3_600_000).toISOString(),
      ageHours,
      status,
      accountId,
      accountName: accountId ? nameOf(accountId) : null,
      note,
      live: false,
    }));
}

export async function listLeads() {
  const { session, territoryIds, accounts } = await scope();
  const nameOf = (id: string) => accounts.find((account) => account.id === id)?.name ?? "";
  const live = session.role === "manager" && !session.preview ? await liveLeads() : [];
  return {
    live,
    sample: sampleLeads(territoryIds, nameOf),
    dealers: accounts
      .map((account) => ({
        id: account.id,
        name: account.name,
        place: `${account.city}, ${account.state}`,
        zip: account.zip,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

function stopsFor(repIds: Set<string>, accounts: fx.FxAccount[], nowMinutes: number): Stop[] {
  return fx.stops
    .filter((row) => repIds.has(row[1]))
    .map(([id, repId, accountId, time, minutes, kind, purpose]) => {
      const account = accounts.find((item) => item.id === accountId)!;
      const [hour, minute] = time.split(":").map(Number);
      return {
        id,
        accountId,
        accountName: account.name,
        place: `${account.city}, ${account.state}`,
        time,
        minutes,
        kind,
        purpose,
        done: hour * 60 + minute + minutes <= nowMinutes,
        live: hour * 60 + minute <= nowMinutes && nowMinutes < hour * 60 + minute + minutes,
        phone: account.contact[2],
        repName: repOf(repId)?.name ?? "",
      };
    })
    .sort((a, b) => a.time.localeCompare(b.time));
}

// Cached per request: the layout (for the welcome tour) and the home screen
// both read it.
export const getOverview = cache(async (): Promise<Overview> => {
  const s = await scoped();
  const repNameOf = (accountId: string) =>
    repOf(s.accounts.find((account) => account.id === accountId)?.repId ?? "")?.name ?? "";
  const now = easternParts();
  const leads = sampleLeads(s.territoryIds, () => "");

  const run = (repId: string) =>
    s.accounts.filter((account) => account.repId === repId).reduce((sum, a) => sum + a.run, 0);
  const totalRun = s.reps.reduce((sum, rep) => sum + run(rep.id), 0);
  const plan = s.reps.reduce((sum, rep) => sum + run(rep.id) / rep.pace, 0);
  const ytdSales = totalRun * now.yearElapsed;
  const monthlyQuota = plan / 12;
  const monthSales = s.reps.reduce(
    (sum, rep) => sum + (run(rep.id) / 12) * now.monthElapsed,
    0,
  );

  const openQuotes = s.quotes.filter((quote) => OPEN_STAGES.has(quote.stage));
  const inFlight = s.orders.filter((order) => IN_FLIGHT.has(order.status));
  const blocked = inFlight.filter(
    (order) => order.status === "Backorder" || order.status === "Credit hold",
  );
  const openClaims = s.claims.filter((claim) => claim.status !== "Resolved");

  const alerts: Alert[] = [];
  for (const order of blocked) {
    alerts.push({
      id: `order-${order.id}`,
      tone: order.status === "Credit hold" ? "critical" : "warn",
      title:
        order.status === "Credit hold"
          ? `${order.id} is on credit hold`
          : `${order.id} is backordered`,
      detail: `${order.accountName} · ${order.project}`,
      href: "/rep/orders",
      repName: repNameOf(order.accountId),
    });
  }
  for (const claim of openClaims.filter((item) => item.status === "New")) {
    alerts.push({
      id: `claim-${claim.id}`,
      tone: "warn",
      title: `${claim.kind} claim needs your sign-off`,
      detail: `${claim.accountName} · ${claim.item}`,
      href: "/rep/service",
      repName: repNameOf(claim.accountId),
    });
  }
  for (const quote of openQuotes.filter((item) => item.expiresInDays <= 3)) {
    alerts.push({
      id: `quote-${quote.id}`,
      tone: "warn",
      title: `Quote ${quote.id} expires ${quote.expiresInDays <= 1 ? "tomorrow" : `in ${quote.expiresInDays} days`}`,
      detail: `${quote.accountName} · ${money(quote.value)}`,
      href: "/rep/pipeline",
      repName: repNameOf(quote.accountId),
    });
  }
  const unrouted = leads.filter((lead) => lead.status === "New");
  if (unrouted.length) {
    alerts.push({
      id: "leads-new",
      tone: "info",
      title: `${unrouted.length} new ${unrouted.length === 1 ? "lead" : "leads"} to route`,
      detail: unrouted.map((lead) => lead.place).join(" · "),
      href: "/rep/leads",
      repName: "",
    });
  }
  for (const account of s.accounts.filter((item) => (item.lastVisitDays ?? 999) >= 45)) {
    alerts.push({
      id: `visit-${account.id}`,
      tone: "info",
      title: `${account.name} hasn't had a visit in ${account.lastVisitDays} days`,
      detail: `${account.city}, ${account.state}`,
      href: `/rep/accounts/${account.id}`,
      repName: repOf(account.repId)?.name ?? "",
    });
  }
  const rank = { critical: 0, warn: 1, info: 2, good: 3, neutral: 4 };
  alerts.sort((a, b) => rank[a.tone] - rank[b.tone]);

  const weeklyBase = totalRun / 52;
  const weekProgress = Math.min(1, Math.max(0.2, (now.weekday === 0 ? 5 : now.weekday) / 5));
  const mondayOffset = -((now.weekday + 6) % 7);
  const weeks = fx.weeklyShape.map((factor, index) => {
    const current = index === fx.weeklyShape.length - 1;
    const weeksBack = fx.weeklyShape.length - 1 - index;
    return {
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        timeZone: TERRITORY_TZ,
      }).format(new Date(Date.now() + (mondayOffset - weeksBack * 7) * DAY)),
      value: Math.round(weeklyBase * factor * (current ? weekProgress : 1)),
      current,
    };
  });

  const mix = ["Designer", "Premier", "Accent"].map((series, index) => {
    const share = totalRun
      ? s.reps.reduce((sum, rep) => sum + run(rep.id) * rep.mix[index], 0) / totalRun
      : 0;
    return { series, pct: share * 100, value: Math.round(ytdSales * share) };
  });

  const own = s.reps.length === 1 ? s.reps[0] : null;
  return {
    scopeLabel: own
      ? (fx.territories.find((item) => item.id === own.territoryId)?.name ?? "")
      : "All territories",
    dateLabel: new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: TERRITORY_TZ,
    }).format(new Date()),
    greeting: now.hour < 12 ? "Good morning" : now.hour < 17 ? "Good afternoon" : "Good evening",
    ytd: {
      sales: Math.round(ytdSales),
      plan: Math.round(plan),
      pct: plan ? (ytdSales / plan) * 100 : 0,
      pacePct: now.yearElapsed * 100,
      aheadPts: plan ? (ytdSales / plan - now.yearElapsed) * 100 : 0,
    },
    month: {
      sales: Math.round(monthSales),
      quota: Math.round(monthlyQuota),
      pct: monthlyQuota ? (monthSales / monthlyQuota) * 100 : 0,
    },
    kpis: {
      pipelineValue: openQuotes.reduce((sum, quote) => sum + quote.value, 0),
      pipelineCount: openQuotes.length,
      ordersInFlight: inFlight.length,
      ordersBlocked: blocked.length,
      openClaims: openClaims.length,
      oldestClaimDays: openClaims.reduce((max, claim) => Math.max(max, claim.ageDays), 0),
      newLeads: unrouted.length,
    },
    dealers: s.accounts.length,
    stops: stopsFor(s.repIds, s.accounts, now.minutes),
    alerts: alerts.slice(0, 12),
    weeks,
    mix,
  };
});

// The manager's roll-up, one row per rep. Reps never get this: a rep's
// session resolves to null here, exactly as an out-of-territory account does.
export async function getTeam(): Promise<Team | null> {
  const s = await scoped();
  if (s.session.role !== "manager") return null;
  const now = easternParts();

  const reps: TeamRep[] = s.reps.map((rep) => {
    const accounts = s.accounts.filter((account) => account.repId === rep.id);
    const ids = new Set(accounts.map((account) => account.id));
    const territory = fx.territories.find((item) => item.id === rep.territoryId);
    const run = accounts.reduce((sum, account) => sum + account.run, 0);
    const plan = run / rep.pace;
    const ytdSales = run * now.yearElapsed;
    const open = s.quotes.filter((quote) => ids.has(quote.accountId) && OPEN_STAGES.has(quote.stage));
    const held = s.orders.filter(
      (order) =>
        ids.has(order.accountId) && (order.status === "Backorder" || order.status === "Credit hold"),
    );
    const onHold = held.filter((order) => order.status === "Credit hold").length;
    const newClaims = s.claims.filter((claim) => ids.has(claim.accountId) && claim.status === "New");
    const atRisk = s.summaries.filter((item) => ids.has(item.id) && item.health === "At risk");
    const overdue = accounts.filter((account) => (account.lastVisitDays ?? 999) >= 45);
    const stops = stopsFor(new Set([rep.id]), s.accounts, now.minutes);

    const flags: TeamRep["flags"] = [];
    if (onHold) flags.push({ label: `${onHold} on credit hold`, tone: "critical" });
    if (atRisk.length) {
      flags.push({
        label: `${atRisk.length} ${atRisk.length === 1 ? "account" : "accounts"} at risk`,
        tone: "critical",
      });
    }
    if (held.length - onHold) flags.push({ label: `${held.length - onHold} backordered`, tone: "warn" });
    if (newClaims.length) {
      flags.push({
        label: `${newClaims.length} ${newClaims.length === 1 ? "claim" : "claims"} to sign off`,
        tone: "warn",
      });
    }
    if (overdue.length) flags.push({ label: `${overdue.length} overdue a visit`, tone: "info" });

    return {
      id: rep.id,
      name: rep.name,
      territory: territory?.name ?? "",
      states: territory?.states ?? "",
      dealers: accounts.length,
      ytdSales: Math.round(ytdSales),
      plan: Math.round(plan),
      pct: plan ? (ytdSales / plan) * 100 : 0,
      aheadPts: plan ? (ytdSales / plan - now.yearElapsed) * 100 : 0,
      pipelineValue: open.reduce((sum, quote) => sum + quote.value, 0),
      pipelineCount: open.length,
      stopsDone: stops.filter((stop) => stop.done).length,
      stopsTotal: stops.length,
      flags,
    };
  });

  reps.sort((a, b) => b.aheadPts - a.aheadPts);
  return {
    reps,
    pacePct: now.yearElapsed * 100,
    ahead: reps.filter((rep) => rep.aheadPts >= 0).length,
    behind: reps.filter((rep) => rep.aheadPts < 0).length,
  };
}

// Figures the welcome tour quotes back to the viewer. All of it is already
// inside their scope; nothing here widens what a rep can see.
export async function getTourFacts(): Promise<TourFacts> {
  const [overview, viewer, team] = await Promise.all([getOverview(), getViewer(), getTeam()]);
  const stop = overview.stops.find((item) => !item.done) ?? overview.stops[0] ?? null;
  const alert = overview.alerts[0] ?? null;
  return {
    role: viewer.role,
    firstName: viewer.name?.split(" ")[0] ?? null,
    territory: viewer.territory,
    dealers: overview.dealers,
    reps: team?.reps.length ?? 1,
    stop: stop
      ? {
          name: stop.accountName,
          time: stop.time,
          kind: stop.kind,
          state: stop.done ? "done" : stop.live ? "now" : "next",
        }
      : null,
    stopsTotal: overview.stops.length,
    alert: alert ? { title: alert.title, detail: alert.detail, tone: alert.tone } : null,
    alerts: overview.alerts.length,
    pipelineValue: overview.kpis.pipelineValue,
    pipelineCount: overview.kpis.pipelineCount,
    ordersInFlight: overview.kpis.ordersInFlight,
    ordersBlocked: overview.kpis.ordersBlocked,
    team: (team?.reps ?? []).slice(0, 4).map((rep) => ({
      name: rep.name,
      territory: rep.territory,
      pct: rep.pct,
      aheadPts: rep.aheadPts,
    })),
  };
}

function briefFor(
  account: fx.FxAccount,
  summary: AccountSummary,
  quotes: Quote[],
  orders: Order[],
  claims: Claim[],
): BriefPoint[] {
  const points: BriefPoint[] = [];
  if (account.credit === "Hold") {
    points.push({
      tone: "critical",
      text: "Account is on credit hold. Orders won't release until the past-due balance clears — raise it before talking new business.",
    });
  } else if (account.credit === "Watch") {
    points.push({
      tone: "warn",
      text: "Accounting has this account on credit watch. Confirm payment timing on open invoices.",
    });
  }
  if (account.priorRun) {
    const change = Math.round(summary.changePct);
    points.push({
      tone: change >= 5 ? "good" : change <= -5 ? "warn" : "neutral",
      text: `Purchases are ${money(summary.ytdSales)} year to date, ${change >= 0 ? "up" : "down"} ${Math.abs(change)}% on last year.`,
    });
  } else {
    points.push({
      tone: "info",
      text: `New account this year with ${money(summary.ytdSales)} in purchases so far.`,
    });
  }
  for (const order of orders.filter((item) => item.issue)) {
    points.push({ tone: "warn", text: `${order.id} (${order.project}): ${order.issue}` });
  }
  for (const claim of claims.filter((item) => item.status !== "Resolved")) {
    points.push({
      tone: claim.status === "New" ? "warn" : "info",
      text: `Open ${claim.kind.toLowerCase()} claim ${claim.id} — ${claim.item}. ${claim.note}`,
    });
  }
  const open = quotes.filter((quote) => OPEN_STAGES.has(quote.stage));
  for (const quote of open.filter((item) => item.expiresInDays <= 7)) {
    points.push({
      tone: "warn",
      text: `Quote ${quote.id} (${quote.project}, ${money(quote.value)}) expires in ${quote.expiresInDays} ${quote.expiresInDays === 1 ? "day" : "days"}. Next step: ${quote.nextStep}.`,
    });
  }
  const largest = [...open].sort((a, b) => b.value - a.value)[0];
  if (largest && largest.expiresInDays > 7) {
    points.push({
      tone: "info",
      text: `Biggest open quote is ${largest.project} at ${money(largest.value)}. Next step: ${largest.nextStep}.`,
    });
  }
  for (const [slug, installed, condition] of account.displays) {
    if (condition === "Current") continue;
    points.push({
      tone: "info",
      text:
        condition === "Damaged"
          ? `The ${styleName(slug)} display is damaged — inspect it and order replacement doors.`
          : `The ${styleName(slug)} display dates from ${installed}. Propose a refresh.`,
    });
  }
  if (!account.displays.length) {
    points.push({
      tone: "info",
      text: "No JSI display on the showroom floor yet. Bring the display program sheet.",
    });
  }
  return points.slice(0, 7);
}

export async function getAccount(id: string): Promise<AccountDetail | null> {
  const s = await scoped();
  // Out-of-territory ids are indistinguishable from ids that don't exist.
  if (!/^[a-z0-9-]{1,40}$/.test(id) || !s.accountIds.has(id)) return null;
  const account = s.accounts.find((item) => item.id === id)!;
  const summary = s.summaries.find((item) => item.id === id)!;
  const quotes = s.quotes.filter((quote) => quote.accountId === id);
  const orders = s.orders.filter((order) => order.accountId === id);
  const claims = s.claims.filter((claim) => claim.accountId === id);
  const visits: Visit[] = fx.visits
    .filter((row) => row[0] === id)
    .map(([, days, kind, text], index) => ({
      id: `${id}-v${index}`,
      at: at(-days),
      daysAgo: days,
      kind,
      summary: text,
      by: summary.repName,
    }));

  return {
    ...summary,
    zip: account.zip,
    since: account.since,
    software: account.software,
    contactRole: account.contact[1],
    contactEmail: account.contact[3],
    notes: account.notes,
    displays: account.displays.map(([slug, installed, condition]) => ({
      styleSlug: slug,
      styleName: styleName(slug),
      installed,
      condition,
    })),
    quotes,
    orders,
    claims,
    visits,
    brief: briefFor(account, summary, quotes, orders, claims),
  };
}

export async function getToolkit(): Promise<Toolkit> {
  const { accounts } = await scope();
  const shipDays = { "In stock": "5–7 days", Low: "7–10 days", Backorder: "2–3 weeks" } as const;
  return {
    styles: catalog.map((style) => ({
      slug: style.slug,
      name: style.name,
      series: style.series,
      finish: style.finish,
      doorStyle: style.doorStyle,
      room: style.room,
    })),
    stock: fx.stock.map((row) => ({
      collection: row.collection,
      series: row.series,
      byWarehouse: fx.warehouses.map((warehouse, index) => ({
        warehouse,
        status: row.status[index],
        shipDays: shipDays[row.status[index]],
      })),
    })),
    priceIndex: fx.priceIndex.map((row) => ({
      ...row,
      build: catalog.find((style) => style.series === row.series)?.construction ?? [],
    })),
    accounts: accounts
      .map((account) => ({ id: account.id, name: account.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

// The books a person can be assigned when an administrator gives them portal
// access. Labels only: no account data, and the caller (the site admin) checks
// for an administrator itself.
export function repBookOptions() {
  return fx.reps.map((rep) => ({
    repId: rep.id,
    territory: fx.territories.find((item) => item.id === rep.territoryId)?.name ?? rep.id,
  }));
}

// --- Writes -----------------------------------------------------------------
// These validate the caller's scope and return the record the screen should
// show. Persistence is the one piece still stubbed: there are no rep tables
// yet, so a reload restores the sample data.

export async function assertAccountInScope(accountId: string) {
  const { accounts, session } = await scope();
  const account = /^[a-z0-9-]{1,40}$/.test(accountId)
    ? accounts.find((item) => item.id === accountId)
    : undefined;
  return account ? { account, session } : null;
}

export async function assertLeadInScope(leadId: string) {
  const { territoryIds } = await scope();
  const row = fx.leads.find((lead) => lead[0] === leadId);
  if (!row || !territoryIds.has(row[1])) return null;
  return { id: row[0], territoryId: row[1] };
}

export async function accountTerritory(accountId: string) {
  const { accounts } = await scope();
  const account = accounts.find((item) => item.id === accountId);
  return account ? (repOf(account.repId)?.territoryId ?? null) : null;
}
