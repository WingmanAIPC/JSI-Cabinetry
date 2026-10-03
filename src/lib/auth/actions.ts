"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { audit, fingerprint } from "@/lib/security/audit";
import { SIGN_IN_LIMITS } from "@/lib/security/policy";
import { clearRateLimit, clientIp, rateLimit } from "@/lib/security/rate-limit";
import { safeNextPath } from "@/lib/security/redirect";
import { supabaseConfigured } from "@/lib/supabase/cookies";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { error?: string; notice?: string } | undefined;

type Area = "rep" | "admin";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}$/;
// One message for every credential failure, so the form never confirms
// whether an email has an account.
const BAD_CREDENTIALS = "That email and password don't match.";

function areaOf(formData: FormData): Area {
  return formData.get("area") === "admin" ? "admin" : "rep";
}

export async function signIn(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const area = areaOf(formData);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"), `/${area}`);

  const ip = fingerprint(clientIp(await headers()));
  const account = fingerprint(email);
  const accountKey = `signin:account:${account}`;
  const byIp = rateLimit(`signin:ip:${ip}`, SIGN_IN_LIMITS.perIp);
  const byAccount = rateLimit(accountKey, SIGN_IN_LIMITS.perAccount);
  if (!byIp.ok || !byAccount.ok) {
    audit("auth.signin.throttled", { area, ip, account });
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }

  if (!EMAIL.test(email) || email.length > 254 || password.length < 8 || password.length > 256) {
    return { error: BAD_CREDENTIALS };
  }
  if (!supabaseConfigured()) {
    return { error: "Sign-in isn't configured for this environment." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    audit("auth.signin.failed", { area, ip, account });
    return { error: BAD_CREDENTIALS };
  }

  clearRateLimit(accountKey);
  audit("auth.signin.ok", { area, ip, account });
  // If a second factor is enrolled, the destination's own check sends the user
  // back to the code step; the password alone opens nothing.
  redirect(next);
}

export async function verifyMfa(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const area = areaOf(formData);
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  const next = safeNextPath(formData.get("next"), `/${area}`);
  if (!/^\d{6}$/.test(code)) return { error: "Enter the 6-digit code from your authenticator." };
  if (!supabaseConfigured()) redirect(`/${area}/login`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/${area}/login`);

  const limit = rateLimit(`mfa:${user.id}`, SIGN_IN_LIMITS.perAccount);
  if (!limit.ok) {
    audit("auth.signin.throttled", { area, user: user.id, step: "mfa" });
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.[0];
  if (!factor) redirect(next);

  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId: factor.id,
    code,
  });
  if (error) {
    audit("auth.mfa.failed", { area, user: user.id });
    return { error: "That code didn't match. Check the app and try again." };
  }

  clearRateLimit(`mfa:${user.id}`);
  audit("auth.mfa.ok", { area, user: user.id });
  redirect(next);
}

// First-admin bootstrap. Off unless ADMIN_ALLOW_SIGNUP=1 is set; turn it back
// off (and disable sign-ups in Supabase Auth settings) once the admin exists.
export async function signUp(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (process.env.ADMIN_ALLOW_SIGNUP !== "1") {
    return { error: "Account creation is turned off." };
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const ip = fingerprint(clientIp(await headers()));
  if (!rateLimit(`signup:ip:${ip}`, { limit: 5, windowMs: 60 * 60 * 1000 }).ok) {
    return { error: "Too many attempts. Try again later." };
  }
  if (!EMAIL.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (password.length < 12 || password.length > 256) {
    return { error: "Use a password of at least 12 characters." };
  }
  if (!supabaseConfigured()) {
    return { error: "Sign-in isn't configured for this environment." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: "That account couldn't be created." };
  if (!data.session) return { notice: "Check your email to confirm the account, then sign in." };
  redirect("/admin");
}

export async function signOut(formData: FormData) {
  const area = areaOf(formData);
  const idle = formData.get("reason") === "idle";
  if (supabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.auth.signOut({ scope: "local" });
      audit(idle ? "auth.idle_lock" : "auth.signout", { area, user: user.id });
    }
  }
  redirect(idle ? `/${area}/login?reason=idle` : `/${area}/login`);
}
