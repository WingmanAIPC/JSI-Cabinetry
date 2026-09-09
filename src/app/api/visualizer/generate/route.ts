import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { catalog } from "@/data/catalog";
import { generateKitchenRenovation } from "@/lib/higgsfield";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const maxDuration = 120;

function hashIp(ip: string) {
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

function publicOrigin(req: NextRequest) {
  const proto = req.headers.get("x-forwarded-proto") || "http";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  return `${proto}://${host}`;
}

async function persistRemoteImage(
  supabase: ReturnType<typeof createServiceClient>,
  url: string,
  key: string,
) {
  if (!url.startsWith("http")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const buffer = Buffer.from(await res.arrayBuffer());
    const path = `outputs/${key}.jpg`;
    const { error } = await supabase.storage
      .from("visualizer")
      .upload(path, buffer, { contentType: "image/jpeg", upsert: true });
    if (error) return url;
    return supabase.storage.from("visualizer").getPublicUrl(path).data.publicUrl;
  } catch {
    return url;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = hashIp(ip);
  const sessionCount = Number(req.cookies.get("jsi_viz")?.value || 0);
  if (sessionCount >= 3) {
    return NextResponse.json(
      { error: "This browser has reached the preview limit. Try again later." },
      { status: 429 },
    );
  }

  const form = await req.formData();
  const photo = form.get("photo");
  const stylesRaw = form.get("styles");

  if (!(photo instanceof File)) {
    return NextResponse.json({ error: "Photo required" }, { status: 400 });
  }
  if (photo.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Photo must be under 10MB" }, { status: 400 });
  }

  let slugs: string[] = [];
  try {
    slugs = JSON.parse(String(stylesRaw || "[]"));
  } catch {
    slugs = [];
  }
  slugs = [...new Set(slugs)].slice(0, 3);
  if (!slugs.length) {
    return NextResponse.json({ error: "Pick at least one style" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const origin = publicOrigin(req);
  const ext = photo.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const path = `sources/${crypto.randomUUID()}.${safeExt}`;
  const buffer = Buffer.from(await photo.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("visualizer")
    .upload(path, buffer, { contentType: photo.type || "image/jpeg", upsert: true });

  let sourceUrl = `${origin}/images/home/hero.jpg`;
  if (!uploadError) {
    sourceUrl = supabase.storage.from("visualizer").getPublicUrl(path).data.publicUrl;
  }

  const { data: started, error: startError } = await supabase.rpc(
    "start_visualizer_session",
    {
      p_styles: slugs,
      p_source_url: sourceUrl,
      p_ip_hash: ipHash,
    },
  );

  if (startError || !started) {
    const rateLimited = startError?.message?.includes("rate_limited");
    return NextResponse.json(
      {
        error: rateLimited
          ? "Too many generations. Try again later."
          : "Could not start a session",
      },
      { status: rateLimited ? 429 : 500 },
    );
  }

  const session = started as { id: string; share_id: string };

  const jobs = slugs.map(async (slug) => {
    const style = catalog.find((item) => item.slug === slug);
    if (!style) return null;
    const styleRef = `${origin}/images/catalog/${style.slug}-door.jpg`;
    const fallback = `${origin}/images/catalog/${style.slug}-hero.jpg`;
    try {
      const generated = await generateKitchenRenovation({
        kitchenImageUrl: sourceUrl,
        styleReferenceUrl: styleRef,
        styleName: style.name,
        finish: style.finish,
        doorStyle: style.doorStyle,
      });
      const url = generated.preview
        ? fallback
        : await persistRemoteImage(
            supabase,
            generated.url,
            `${session.id}-${style.slug}`,
          );
      return {
        styleId: style.slug,
        styleName: style.name,
        url,
        preview: generated.preview,
        requestId: generated.requestId,
        failed: false,
      };
    } catch (error) {
      return {
        styleId: style.slug,
        styleName: style.name,
        url: fallback,
        preview: true,
        requestId: null as string | null,
        failed: true,
        error: (error as Error).message,
      };
    }
  });

  const outputs = (await Promise.all(jobs)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );
  const requestIds = outputs
    .map((item) => item.requestId)
    .filter((id): id is string => Boolean(id));
  const status = outputs.some((item) => !item.failed && !item.preview)
    ? "ready"
    : outputs.every((item) => item.failed)
      ? "failed"
      : "ready";

  await supabase.rpc("finalize_visualizer_session", {
    p_id: session.id,
    p_outputs: outputs,
    p_request_ids: requestIds,
    p_status: status,
    p_source_url: sourceUrl,
  });

  const response = NextResponse.json({
    shareId: session.share_id,
    sourceUrl,
    outputs,
    preview: outputs.some((item) => item.preview),
  });
  response.cookies.set("jsi_viz", String(sessionCount + 1), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60,
    path: "/",
  });
  return response;
}
