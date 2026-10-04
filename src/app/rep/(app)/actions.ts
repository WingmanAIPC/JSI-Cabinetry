"use server";

import { catalog } from "@/data/catalog";
import {
  accountTerritory,
  assertAccountInScope,
  assertLeadInScope,
  getViewer,
} from "@/lib/rep/data";
import { requireRep } from "@/lib/rep/session";
import { markTourSeen } from "@/lib/rep/tour";
import type { Claim, Stop, Visit } from "@/lib/rep/types";
import { audit } from "@/lib/security/audit";
import { rateLimit } from "@/lib/security/rate-limit";

// Every action here is reachable by a direct POST, so each one re-derives the
// caller from the session, checks the target is inside their territory, and
// validates its input before doing anything. Arguments are typed for the
// client's benefit only; at runtime they are treated as unknown.

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const VISIT_KINDS: Stop["kind"][] = [
  "Showroom visit",
  "Line training",
  "Display install",
  "Jobsite",
  "Prospect call",
];
const CLAIM_KINDS: Claim["kind"][] = [
  "Freight damage",
  "Missing part",
  "Finish defect",
  "Warranty",
];

const DENIED = "That account isn't in your territory.";
const BUSY = "You're moving fast — give it a few seconds and try again.";

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

function throttled(userId: string, action: string) {
  return !rateLimit(`rep:${action}:${userId}`, { limit: 20, windowMs: 60_000 }).ok;
}

export async function logVisit(input: {
  accountId: string;
  kind: string;
  summary: string;
}): Promise<Result<Visit>> {
  const target = await assertAccountInScope(text(input?.accountId, 40));
  if (!target) {
    audit("access.denied", { action: "visit.log" });
    return { ok: false, error: DENIED };
  }
  if (throttled(target.session.userId, "visit")) return { ok: false, error: BUSY };

  const kind = VISIT_KINDS.find((item) => item === input?.kind);
  const summary = text(input?.summary, 600);
  if (!kind) return { ok: false, error: "Pick what kind of visit this was." };
  if (summary.length < 4) return { ok: false, error: "Add a line about what happened." };

  const viewer = await getViewer();
  audit("rep.visit.logged", { user: target.session.userId, account: target.account.id });
  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      daysAgo: 0,
      kind,
      summary,
      by: viewer.name ?? "You",
    },
  };
}

export async function routeLead(input: {
  leadId: string;
  accountId: string;
}): Promise<Result<{ accountId: string; accountName: string }>> {
  const lead = await assertLeadInScope(text(input?.leadId, 40));
  const target = await assertAccountInScope(text(input?.accountId, 40));
  if (!lead || !target) {
    audit("access.denied", { action: "lead.route" });
    return { ok: false, error: "That lead or dealer isn't in your territory." };
  }
  if (throttled(target.session.userId, "lead")) return { ok: false, error: BUSY };
  if ((await accountTerritory(target.account.id)) !== lead.territoryId) {
    return { ok: false, error: "Route this lead to a dealer in its own territory." };
  }
  if (target.account.credit === "Hold") {
    return { ok: false, error: `${target.account.name} is on credit hold. Pick another dealer.` };
  }

  audit("rep.lead.routed", {
    user: target.session.userId,
    lead: lead.id,
    account: target.account.id,
  });
  return { ok: true, data: { accountId: target.account.id, accountName: target.account.name } };
}

export async function fileClaim(input: {
  accountId: string;
  kind: string;
  orderId: string;
  item: string;
  note: string;
  photos: number;
}): Promise<Result<Claim>> {
  const target = await assertAccountInScope(text(input?.accountId, 40));
  if (!target) {
    audit("access.denied", { action: "claim.file" });
    return { ok: false, error: DENIED };
  }
  if (throttled(target.session.userId, "claim")) return { ok: false, error: BUSY };

  const kind = CLAIM_KINDS.find((item) => item === input?.kind);
  const item = text(input?.item, 120);
  const note = text(input?.note, 500);
  const orderId = text(input?.orderId, 12).toUpperCase();
  const photos = Number.isInteger(input?.photos) ? Math.min(Math.max(input.photos, 0), 8) : 0;
  if (!kind) return { ok: false, error: "Pick the type of claim." };
  if (item.length < 3) return { ok: false, error: "Describe the cabinet or part." };
  if (orderId && !/^SO-\d{4,6}$/.test(orderId)) {
    return { ok: false, error: "Order numbers look like SO-12345." };
  }

  audit("rep.claim.filed", { user: target.session.userId, account: target.account.id, kind });
  return {
    ok: true,
    data: {
      id: `RP-${String(Math.floor(Math.random() * 900) + 20500)}`,
      accountId: target.account.id,
      accountName: target.account.name,
      orderId: orderId || "—",
      kind,
      item,
      status: "New",
      openedAt: new Date().toISOString(),
      ageDays: 0,
      photos,
      note: note || "Filed from the field.",
    },
  };
}

export async function requestSample(input: {
  accountId: string;
  styleSlug: string;
  quantity: number;
}): Promise<Result<{ reference: string; accountName: string; styleName: string }>> {
  const target = await assertAccountInScope(text(input?.accountId, 40));
  if (!target) {
    audit("access.denied", { action: "sample.request" });
    return { ok: false, error: DENIED };
  }
  if (throttled(target.session.userId, "sample")) return { ok: false, error: BUSY };

  const style = catalog.find((item) => item.slug === input?.styleSlug);
  const quantity = Number.isInteger(input?.quantity) ? input.quantity : 0;
  if (!style) return { ok: false, error: "Pick a door style." };
  if (quantity < 1 || quantity > 6) return { ok: false, error: "Sample orders are 1 to 6 doors." };

  audit("rep.sample.requested", {
    user: target.session.userId,
    account: target.account.id,
    style: style.slug,
    quantity,
  });
  return {
    ok: true,
    data: {
      reference: `SD-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      accountName: target.account.name,
      styleName: style.name,
    },
  };
}

// Records that the signed-in user has been through the welcome tour. It takes
// no input: the only thing written is derived from the caller's own session.
export async function finishTour(): Promise<void> {
  await markTourSeen(await requireRep());
}
