import {
  HiggsfieldClient,
  InputImage,
  NotEnoughCreditsError,
  type JobSet,
} from "@higgsfield/client";
import { createHiggsfieldClient } from "@higgsfield/client/v2";

const CREDITS_MESSAGE =
  "Kitchen rendering is paused because the Higgsfield Cloud API key is out of credits. Add credits to that API key — it is separate from the Higgsfield Apps subscription — then try again.";

function credentials() {
  const combined = process.env.HF_CREDENTIALS?.trim();
  if (combined?.includes(":")) return combined;

  const keyId = process.env.HF_API_KEY?.trim();
  const secret = process.env.HF_API_SECRET?.trim();
  if (keyId && secret) return `${keyId}:${secret}`;

  return undefined;
}

function credentialParts() {
  const creds = credentials();
  if (!creds) return undefined;
  const [apiKey, apiSecret] = creds.split(":");
  if (!apiKey || !apiSecret) return undefined;
  return { apiKey, apiSecret };
}

export function higgsfieldConfigured() {
  return Boolean(credentials());
}

function isPublicHttps(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);
  } catch {
    return false;
  }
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

function isCreditsError(error: unknown) {
  if (error instanceof NotEnoughCreditsError) return true;
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /not_enough_credits|not enough credits/i.test(message);
}

export function higgsfieldErrorMessage(error: unknown) {
  if (isCreditsError(error)) return CREDITS_MESSAGE;
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Kitchen rendering failed. Try another photo or door.";
}

function v1Client() {
  const parts = credentialParts();
  if (!parts) throw new Error("Higgsfield Cloud API keys are not configured.");
  return new HiggsfieldClient({
    apiKey: parts.apiKey,
    apiSecret: parts.apiSecret,
    headers: { "User-Agent": "higgsfield-server-js/2.0" },
    timeout: 180000,
    maxPollTime: 240000,
  });
}

function v2Client() {
  const creds = credentials();
  if (!creds) throw new Error("Higgsfield Cloud API keys are not configured.");
  return createHiggsfieldClient({
    credentials: creds,
    timeout: 180000,
    maxPollTime: 240000,
  });
}

function requirePublicUrl(url: string | undefined, label: string) {
  if (isPublicHttps(url)) return url;
  throw new Error(`${label} must be a public HTTPS image Higgsfield can fetch.`);
}

function urlFromJobSet(jobSet: JobSet) {
  if (jobSet.isNsfw) throw new Error("Higgsfield rejected the photo.");
  if (jobSet.isFailed) throw new Error("Higgsfield could not finish this kitchen.");
  return jobSet.jobs[0]?.results?.raw?.url ?? null;
}

function urlFromV2(result: {
  status?: string;
  images?: { url?: string }[];
  jobs?: { results?: { raw?: { url?: string } } }[];
  request_id?: string;
}) {
  if (result.status === "nsfw") throw new Error("Higgsfield rejected the photo.");
  if (result.status === "failed") {
    throw new Error("Higgsfield could not finish this kitchen.");
  }
  return result.images?.[0]?.url || result.jobs?.[0]?.results?.raw?.url || null;
}

type ModelKind = "gpt" | "nano";

function modelsToTry(): { kind: ModelKind; endpoint: string }[] {
  const raw = (process.env.HF_IMAGE_MODEL || "").trim();
  const nano = { kind: "nano" as const, endpoint: "/v1/text2image/nano-banana" };
  const gpt = { kind: "gpt" as const, endpoint: "openai/gpt-image-2" };
  if (/nano/i.test(raw)) return [nano, gpt];
  return [gpt, nano];
}

async function generateWithModel(input: {
  kind: ModelKind;
  endpoint: string;
  prompt: string;
  kitchenUrl: string;
  doorUrl: string;
}) {
  const inputImages = [
    InputImage.fromUrl(input.kitchenUrl),
    InputImage.fromUrl(input.doorUrl),
  ];

  if (input.kind === "nano") {
    const jobSet = await v1Client().generate(input.endpoint, {
      prompt: input.prompt,
      aspect_ratio: "4:3",
      input_images: inputImages,
    });
    const url = urlFromJobSet(jobSet);
    return { url, requestId: jobSet.id };
  }

  const result = await v2Client().subscribe(input.endpoint, {
    input: {
      prompt: input.prompt,
      aspect_ratio: "3:2",
      quality: "high",
      resolution: "1k",
      input_images: inputImages,
    },
    withPolling: true,
  });
  const url = urlFromV2(result);
  return { url, requestId: result.request_id ?? null };
}

export async function generateKitchenRenovation(input: {
  kitchenImageUrl: string;
  styleReferenceUrl: string;
  styleName: string;
  finish: string;
  doorStyle: string;
}) {
  if (!credentials()) {
    throw new Error("Higgsfield Cloud API keys are not configured.");
  }

  const kitchenUrl = requirePublicUrl(input.kitchenImageUrl, "Kitchen photo");
  const doorUrl = requirePublicUrl(input.styleReferenceUrl, "Cabinet door");

  const prompt = renovationPrompt(input.styleName, input.finish, input.doorStyle);
  let lastError: unknown;

  for (const model of modelsToTry()) {
    try {
      const generated = await generateWithModel({
        kind: model.kind,
        endpoint: model.endpoint,
        prompt,
        kitchenUrl,
        doorUrl,
      });
      if (!generated.url) throw new Error("Higgsfield returned no image.");
      return {
        preview: false as const,
        url: generated.url,
        requestId: generated.requestId,
      };
    } catch (error) {
      if (isCreditsError(error)) throw new Error(CREDITS_MESSAGE);
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Higgsfield could not render this kitchen.");
}
