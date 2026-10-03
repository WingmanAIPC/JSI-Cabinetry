import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { catalog } from "@/data/catalog";
import {
  generateKitchenRenovation,
  visualizerConfigured,
  visualizerErrorMessage,
} from "@/lib/visualizer-ai";
import { clientIp } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const maxDuration = 300;

function hashIp(ip: string) {
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

function isPublicHttps(url: string) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)
    );
  } catch {
    return false;
  }
}

async function persistBuffer(
  supabase: ReturnType<typeof createServiceClient>,
  buffer: Buffer,
  path: string,
  contentType: string,
) {
  const { error } = await supabase.storage
    .from("visualizer")
    .upload(path, buffer, { contentType, upsert: true });
  if (error) throw error;
  return supabase.storage.from("visualizer").getPublicUrl(path).data.publicUrl;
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
    return persistBuffer(
      supabase,
      buffer,
      `outputs/${key}.jpg`,
      "image/jpeg",
    );
  } catch {
    return url;
  }
}

// The file's own bytes decide what it is. The browser-supplied name and MIME
// type are attacker-controlled and would otherwise let HTML or SVG be stored
// in the public bucket under an image URL.
function sniffImage(buffer: Buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: "png", contentType: "image/png" };
  }
  if (
    buffer.subarray(0, 4).toString("latin1") === "RIFF" &&
    buffer.subarray(8, 12).toString("latin1") === "WEBP"
  ) {
    return { ext: "webp", contentType: "image/webp" };
  }
  return null;
}

async function doorBuffer(slug: string) {
  const path = join(process.cwd(), "public/images/catalog", `${slug}-door.jpg`);
  return readFile(path);
}

export async function POST(req: NextRequest) {
  const ipHash = hashIp(clientIp(req.headers));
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
    const parsed: unknown = JSON.parse(String(stylesRaw || "[]"));
    slugs = Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    slugs = [];
  }
  // Only known catalog styles go any further.
  slugs = [...new Set(slugs)]
    .filter((slug) => catalog.some((item) => item.slug === slug))
    .slice(0, 3);
  if (!slugs.length) {
    return NextResponse.json({ error: "Pick at least one style" }, { status: 400 });
  }

  const buffer = Buffer.from(await photo.arrayBuffer());
  const image = sniffImage(buffer);
  if (!image) {
    return NextResponse.json(
      { error: "Upload a JPEG, PNG, or WebP photo." },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();
  const path = `sources/${crypto.randomUUID()}.${image.ext}`;

  let sourceUrl = "";
  try {
    sourceUrl = await persistBuffer(supabase, buffer, path, image.contentType);
  } catch {
    return NextResponse.json(
      { error: "Could not store the kitchen photo." },
      { status: 500 },
    );
  }

  if (visualizerConfigured() && !isPublicHttps(sourceUrl)) {
    return NextResponse.json(
      { error: "Kitchen photo must be stored at a public HTTPS URL." },
      { status: 500 },
    );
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
  const live = visualizerConfigured();

  const jobs = slugs.map(async (slug) => {
    const style = catalog.find((item) => item.slug === slug);
    if (!style) return null;

    if (!live) {
      return {
        styleId: style.slug,
        styleName: style.name,
        url: `/images/catalog/${style.slug}-hero.jpg`,
        preview: true,
        requestId: null as string | null,
        failed: false,
      };
    }

    try {
      const doorUrl = await persistBuffer(
        supabase,
        await doorBuffer(style.slug),
        `refs/${session.id}/${style.slug}-door.jpg`,
        "image/jpeg",
      );
      const generated = await generateKitchenRenovation({
        kitchenImageUrl: sourceUrl,
        styleReferenceUrl: doorUrl,
        styleName: style.name,
        finish: style.finish,
        doorStyle: style.doorStyle,
      });
      const url = generated.bytes
        ? await persistBuffer(
            supabase,
            generated.bytes,
            `outputs/${session.id}-${style.slug}.jpg`,
            "image/jpeg",
          )
        : await persistRemoteImage(
            supabase,
            generated.url,
            `${session.id}-${style.slug}`,
          );
      return {
        styleId: style.slug,
        styleName: style.name,
        url,
        preview: false,
        requestId: generated.requestId,
        failed: false,
      };
    } catch (error) {
      return {
        styleId: style.slug,
        styleName: style.name,
        url: "",
        preview: false,
        requestId: null as string | null,
        failed: true,
        error: visualizerErrorMessage(error),
      };
    }
  });

  const outputs = (await Promise.all(jobs)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );
  const successful = outputs.filter((item) => !item.failed && item.url);
  const requestIds = successful
    .map((item) => item.requestId)
    .filter((id): id is string => Boolean(id));
  const status = successful.length
    ? "ready"
    : outputs.every((item) => item.failed)
      ? "failed"
      : "ready";

  await supabase.rpc("finalize_visualizer_session", {
    p_id: session.id,
    p_outputs: successful,
    p_request_ids: requestIds,
    p_status: status,
    p_source_url: sourceUrl,
  });

  if (!successful.length) {
    const message =
      outputs.find((item) => item.error)?.error ||
      "Could not render this kitchen. Try another photo.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const response = NextResponse.json({
    shareId: session.share_id,
    sourceUrl,
    outputs: successful,
    preview: successful.some((item) => item.preview),
  });
  response.cookies.set("jsi_viz", String(sessionCount + 1), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60,
    path: "/",
  });
  return response;
}
