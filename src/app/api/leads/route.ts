import { NextRequest, NextResponse } from "next/server";
import { matchDealer } from "@/lib/catalog";
import { audit, fingerprint } from "@/lib/security/audit";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

const TYPES = new Set(["homeowner", "dealer_inquiry", "contact"]);
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}$/;
const MAX_BODY_BYTES = 16 * 1024;

function field(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const cleaned = value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
  return cleaned || null;
}

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients send none; they are still rate limited.
  try {
    const host = new URL(origin).host;
    return host === req.headers.get("host") || host === req.headers.get("x-forwarded-host");
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = fingerprint(clientIp(req.headers));
  const limit = rateLimit(`leads:${ip}`, { limit: 8, windowMs: 10 * 60 * 1000 });
  if (!limit.ok) {
    audit("lead.throttled", { ip });
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Unsupported content type" }, { status: 415 });
  }

  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email = field(body.email, 254)?.toLowerCase() ?? "";
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }
  const zip = field(body.zip, 10);

  const supabase = createServiceClient();
  const { data: dealers } = await supabase.from("dealers").select("*").eq("active", true);
  const dealer = matchDealer(dealers || [], zip ?? "");

  let sessionId: string | null = null;
  const share = field(body.sessionId, 64);
  if (share && /^[A-Za-z0-9_-]+$/.test(share)) {
    const { data: session } = await supabase.rpc("get_visualizer_session", {
      p_share: share,
    });
    sessionId = (session as { id?: string } | null)?.id ?? null;
  }

  const { error } = await supabase.from("leads").insert({
    type: typeof body.type === "string" && TYPES.has(body.type) ? body.type : "contact",
    first_name: field(body.firstName, 80),
    last_name: field(body.lastName, 80),
    email,
    phone: field(body.phone, 32),
    zip,
    city: field(body.city, 80),
    state: field(body.state, 40),
    company: field(body.company, 120),
    message: field(body.message, 2000),
    dealer_id: dealer?.id ?? null,
    session_id: sessionId,
    source: field(body.source, 40) ?? "site",
  });

  if (error) {
    // The database's message stays in the server log; callers get a generic one.
    console.error("lead insert failed:", error.code ?? "unknown");
    return NextResponse.json({ error: "Could not save your request." }, { status: 500 });
  }

  audit("lead.submitted", { ip, routed: Boolean(dealer) });
  return NextResponse.json({ ok: true, dealer: dealer?.name ?? null });
}
