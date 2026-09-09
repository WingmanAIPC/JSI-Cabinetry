import { config, higgsfield } from "@higgsfield/client/v2";

const MODEL = process.env.HF_IMAGE_MODEL || "nano_banana_2";

function credentials() {
  const combined = process.env.HF_CREDENTIALS?.trim();
  if (combined?.includes(":")) return combined;

  const keyId = process.env.HF_API_KEY?.trim();
  const secret = process.env.HF_API_SECRET?.trim();
  if (keyId && secret) return `${keyId}:${secret}`;

  return undefined;
}

export function higgsfieldConfigured() {
  return Boolean(credentials());
}

function renovationPrompt(styleName: string, finish: string, doorStyle: string) {
  return [
    "Photorealistic interior renovation of @image1, a real kitchen photograph.",
    `Replace the existing cabinets only with ${styleName} cabinetry: ${doorStyle} doors in a ${finish} finish.`,
    "Keep the same camera angle, room layout, windows, ceiling, flooring, and appliances unless they are clearly cabinet-integrated.",
    "Match countertop edges to the new cabinet runs. Preserve lighting and reflections.",
    "@image2 is a product reference for the exact door style and color — match that door faithfully.",
    "No text, no watermark, no floorplan overlay.",
  ].join(" ");
}

export async function generateKitchenRenovation(input: {
  kitchenImageUrl: string;
  styleReferenceUrl: string;
  styleName: string;
  finish: string;
  doorStyle: string;
}) {
  const creds = credentials();
  if (!creds) {
    return {
      preview: true as const,
      url: input.styleReferenceUrl,
      requestId: null as string | null,
    };
  }

  config({ credentials: creds });

  const result = await higgsfield.subscribe(MODEL, {
    input: {
      prompt: renovationPrompt(input.styleName, input.finish, input.doorStyle),
      image_references: [input.kitchenImageUrl, input.styleReferenceUrl],
      resolution: "1k",
      aspect_ratio: "4:3",
    },
    withPolling: true,
  });

  const fromImages = result.images?.[0]?.url;
  const fromJobs = (
    result as {
      jobs?: { results?: { raw?: { url?: string } } }[];
    }
  ).jobs?.[0]?.results?.raw?.url;
  const url = fromImages || fromJobs || null;

  if (!url) {
    throw new Error("Higgsfield returned no image");
  }

  return {
    preview: false as const,
    url,
    requestId: result.request_id ?? null,
  };
}
