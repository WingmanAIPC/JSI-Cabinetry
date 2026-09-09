import { NextRequest, NextResponse } from "next/server";
import { matchDealer } from "@/lib/catalog";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email || "").trim();
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: dealers } = await supabase.from("dealers").select("*").eq("active", true);
  const dealer = matchDealer(dealers || [], String(body.zip || ""));

  let sessionId: string | null = null;
  if (body.sessionId) {
    const { data: session } = await supabase.rpc("get_visualizer_session", {
      p_share: body.sessionId,
    });
    sessionId = (session as { id?: string } | null)?.id ?? null;
  }

  const { error } = await supabase.from("leads").insert({
    type: body.type || "contact",
    first_name: body.firstName || null,
    last_name: body.lastName || null,
    email,
    phone: body.phone || null,
    zip: body.zip || null,
    city: body.city || null,
    state: body.state || null,
    company: body.company || null,
    message: body.message || null,
    dealer_id: dealer?.id ?? null,
    session_id: sessionId,
    source: body.source || "site",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, dealer: dealer?.name ?? null });
}
