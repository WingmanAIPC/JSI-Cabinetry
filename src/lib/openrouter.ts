const DEFAULT_MODEL = "google/gemini-3.1-flash-image";
const FALLBACK_MODEL = "openai/gpt-image-2";

function apiKey() {
  return process.env.OPENROUTER_API_KEY?.trim() || undefined;
}

export function openrouterConfigured() {
  return Boolean(apiKey());
}

function modelsToTry() {
  const primary = process.env.OPENROUTER_IMAGE_MODEL?.trim() || DEFAULT_MODEL;
  const fallback = process.env.OPENROUTER_IMAGE_FALLBACK?.trim() || FALLBACK_MODEL;
  return [...new Set([primary, fallback])];
}

function renovationPrompt(styleName: string, finish: string, doorStyle: string) {
  return [
    "This is an image-to-image kitchen renovation, not a new kitchen.",
    "IMAGE 1 is the customer's real kitchen photograph. Keep that exact room: camera angle, architecture, windows, ceiling, flooring, lighting, appliances, furniture, counters, backsplash, and composition. Do not replace it with a catalog or showroom kitchen.",
    "IMAGE 2 is a product photo of one cabinet door. Recolor and restyle every visible cabinet door, drawer front, and cabinet box in IMAGE 1 to match IMAGE 2 exactly — same door profile, color, sheen, and grain.",
    `The selected JSI cabinetry is ${styleName}: ${doorStyle} doors in a ${finish} finish.`,
    "Do not invent a different layout. Hardware should be tasteful and consistent. Photoreal. No text, no watermark, no collage, no split-screen.",
  ].join(" ");
}

function isCreditsStatus(status: number, body: string) {
  return (
    status === 402 ||
    /insufficient.?credit|not enough credit|payment required/i.test(body)
  );
}

export function openrouterErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Kitchen rendering failed. Try another photo or door.";
}

function openrouterFailureMessage(raw: string, status: number) {
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string | { message?: string }[] };
      message?: string;
    };
    const message = parsed.error?.message ?? parsed.message;
    if (typeof message === "string" && message.trim()) return message;
    if (Array.isArray(message)) {
      const first = message.find((item) => item?.message)?.message;
      if (first) return first;
    }
  } catch {
    /* keep fallback */
  }
  if (raw.trim().startsWith("[")) {
    return "OpenRouter rejected the kitchen or door photo. Try another image.";
  }
  return raw.slice(0, 280) || `OpenRouter request failed (${status}).`;
}

function referenceImage(url: string) {
  return {
    type: "image_url" as const,
    image_url: { url },
  };
}

function referencesFromUrls(kitchenUrl: string, doorUrl: string) {
  return [referenceImage(kitchenUrl), referenceImage(doorUrl)];
}

function extractImage(payload: {
  id?: string;
  data?: { b64_json?: string; url?: string }[];
  images?: { b64_json?: string; url?: string }[];
}) {
  const item = payload.data?.[0] || payload.images?.[0];
  if (item?.url) return { url: item.url, requestId: payload.id ?? null };
  if (item?.b64_json) {
    const bytes = Buffer.from(item.b64_json, "base64");
    return {
      url: `data:image/jpeg;base64,${item.b64_json}`,
      bytes,
      requestId: payload.id ?? null,
    };
  }
  return null;
}

async function generateOnce(input: {
  model: string;
  prompt: string;
  kitchenUrl: string;
  doorUrl: string;
}) {
  const key = apiKey();
  if (!key) throw new Error("OpenRouter is not configured.");

  const res = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://jsicabinetry.com",
      "X-Title": "JSI Cabinetry Visualizer",
    },
    body: JSON.stringify({
      model: input.model,
      prompt: input.prompt,
      aspect_ratio: "4:3",
      resolution: input.model.includes("gemini") ? "1K" : undefined,
      quality: input.model.includes("gpt-image") ? "high" : undefined,
      output_format: "jpeg",
      n: 1,
      input_references: referencesFromUrls(input.kitchenUrl, input.doorUrl),
    }),
  });

  const raw = await res.text();
  if (!res.ok) {
    if (isCreditsStatus(res.status, raw)) {
      throw new Error(
        "OpenRouter is out of credits. Add credits at openrouter.ai, then try again.",
      );
    }
    if (res.status === 401) {
      throw new Error("OpenRouter rejected the API key.");
    }
    throw new Error(openrouterFailureMessage(raw, res.status));
  }

  const payload = JSON.parse(raw) as {
    id?: string;
    data?: { b64_json?: string; url?: string }[];
    images?: { b64_json?: string; url?: string }[];
  };
  const image = extractImage(payload);
  if (!image) throw new Error("OpenRouter returned no image.");
  return image;
}

export async function generateKitchenRenovationOpenRouter(input: {
  kitchenImageUrl: string;
  styleReferenceUrl: string;
  styleName: string;
  finish: string;
  doorStyle: string;
}) {
  const prompt = renovationPrompt(input.styleName, input.finish, input.doorStyle);
  let lastError: unknown;

  for (const model of modelsToTry()) {
    try {
      const generated = await generateOnce({
        model,
        prompt,
        kitchenUrl: input.kitchenImageUrl,
        doorUrl: input.styleReferenceUrl,
      });
      return {
        preview: false as const,
        url: generated.url,
        bytes: generated.bytes,
        requestId: generated.requestId,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/out of credits|rejected the API key/i.test(message)) throw error;
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("OpenRouter could not render this kitchen.");
}
