import {
  generateKitchenRenovation as generateWithHiggsfield,
  higgsfieldConfigured,
  higgsfieldErrorMessage,
} from "@/lib/higgsfield";
import {
  generateKitchenRenovationOpenRouter,
  openrouterConfigured,
  openrouterErrorMessage,
} from "@/lib/openrouter";

export function visualizerConfigured() {
  return openrouterConfigured() || higgsfieldConfigured();
}

export function visualizerErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/openrouter/i.test(message)) return openrouterErrorMessage(error);
  if (/higgsfield/i.test(message)) return higgsfieldErrorMessage(error);
  return openrouterErrorMessage(error) || higgsfieldErrorMessage(error);
}

export async function generateKitchenRenovation(input: {
  kitchenImageUrl: string;
  styleReferenceUrl: string;
  styleName: string;
  finish: string;
  doorStyle: string;
}): Promise<{
  preview: false;
  url: string;
  requestId: string | null;
  bytes?: Buffer;
}> {
  if (openrouterConfigured()) {
    return generateKitchenRenovationOpenRouter(input);
  }
  if (higgsfieldConfigured()) {
    return generateWithHiggsfield(input);
  }
  throw new Error(
    "Add OPENROUTER_API_KEY in .env.local to render kitchens, or restore Higgsfield Cloud credits.",
  );
}
