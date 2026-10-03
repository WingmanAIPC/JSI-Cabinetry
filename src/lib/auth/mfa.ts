"use server";

import { revalidatePath } from "next/cache";
import { requireRep } from "@/lib/rep/session";
import { audit } from "@/lib/security/audit";
import { SIGN_IN_LIMITS } from "@/lib/security/policy";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

// Authenticator-app (TOTP) enrollment, backed by Supabase Auth's MFA API.
// Once a factor is verified, the session checks in src/lib/rep/session.ts and
// src/lib/supabase/server.ts refuse anything below the second-factor level.

type Enrollment =
  | { ok: true; factorId: string; qr: string; secret: string }
  | { ok: false; error: string };
type Outcome = { ok: true } | { ok: false; error: string };

const PREVIEW = "Two-factor setup needs a real sign-in — it isn't available to the local preview identity.";
const FACTOR_ID = /^[0-9a-f-]{36}$/i;

export async function startMfaEnrollment(): Promise<Enrollment> {
  const session = await requireRep();
  if (session.preview) return { ok: false, error: PREVIEW };

  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  if (factors?.totp?.length) {
    return { ok: false, error: "An authenticator is already set up on this account." };
  }
  // Clear out enrollments that were started and abandoned.
  for (const factor of factors?.all ?? []) {
    if (factor.status === "unverified") {
      await supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer: "JSI Cabinetry",
    friendlyName: "Authenticator app",
  });
  if (error || !data) return { ok: false, error: "Couldn't start setup. Try again in a moment." };
  return { ok: true, factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

export async function confirmMfaEnrollment(input: {
  factorId: string;
  code: string;
}): Promise<Outcome> {
  const session = await requireRep();
  if (session.preview) return { ok: false, error: PREVIEW };

  const factorId = typeof input?.factorId === "string" ? input.factorId : "";
  const code = typeof input?.code === "string" ? input.code.replace(/\s/g, "") : "";
  if (!FACTOR_ID.test(factorId)) return { ok: false, error: "Start setup again." };
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "Enter the 6-digit code from the app." };
  if (!rateLimit(`mfa:${session.userId}`, SIGN_IN_LIMITS.perAccount).ok) {
    return { ok: false, error: "Too many attempts. Wait a few minutes and try again." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) {
    audit("auth.mfa.failed", { user: session.userId, step: "enroll" });
    return { ok: false, error: "That code didn't match. Check the app and try again." };
  }
  audit("auth.mfa.enrolled", { user: session.userId });
  revalidatePath("/rep/security");
  return { ok: true };
}

export async function removeMfa(input: { factorId: string }): Promise<Outcome> {
  const session = await requireRep();
  if (session.preview) return { ok: false, error: PREVIEW };
  // Reaching here with a verified factor means this session already passed
  // the second-factor check, so removal is always an authenticated act.
  const factorId = typeof input?.factorId === "string" ? input.factorId : "";
  if (!FACTOR_ID.test(factorId)) return { ok: false, error: "That authenticator wasn't found." };

  const supabase = await createClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return { ok: false, error: "Couldn't remove the authenticator. Try again." };
  await supabase.auth.refreshSession();
  audit("auth.mfa.removed", { user: session.userId });
  revalidatePath("/rep/security");
  return { ok: true };
}
