"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { provedEmailRecently } from "@/lib/auth/email-proof";
import { audit, fingerprint } from "@/lib/security/audit";
import { SIGN_IN_LIMITS } from "@/lib/security/policy";
import { clearRateLimit, clientIp, rateLimit } from "@/lib/security/rate-limit";
import { safeNextPath } from "@/lib/security/redirect";
import { supabaseConfigured } from "@/lib/supabase/cookies";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/service";

export type AuthFormState =
  | { error?: string; notice?: string; step?: "code"; email?: string }
  | undefined;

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

  // A blank password is how someone new, or someone who has forgotten theirs,
  // asks to set one. They get a one-time code by email and nothing else: the
  // reply is identical whether or not the address has an account, and the
  // email goes out after the response so the timing doesn't give it away.
  if (area === "rep" && password === "") {
    if (!EMAIL.test(email) || email.length > 254) return { error: "Enter your work email first." };
    audit("auth.code.requested", { area, ip, account });
    if (supabaseConfigured()) {
      after(async () => {
        const { error } = await createPublicClient().auth.resetPasswordForEmail(email);
        if (error) console.error("code email failed:", error.code ?? "unknown");
      });
    }
    return { step: "code", email };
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
  // Someone part-way through choosing a new password goes back to that step.
  if (formData.get("then") === "password") redirect("/rep/login/password");
  redirect(next);
}

// Step two of setting a password: the code from the email. A correct code
// signs the person in for the sole purpose of choosing a password next.
export async function verifyEmailCode(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  const state = { step: "code" as const, email };

  const ip = fingerprint(clientIp(await headers()));
  const account = fingerprint(email);
  const accountKey = `code:account:${account}`;
  const byIp = rateLimit(`code:ip:${ip}`, SIGN_IN_LIMITS.perIp);
  const byAccount = rateLimit(accountKey, SIGN_IN_LIMITS.perAccount);
  if (!byIp.ok || !byAccount.ok) {
    audit("auth.signin.throttled", { area: "rep", ip, account, step: "code" });
    return { ...state, error: "Too many attempts. Wait a few minutes and try again." };
  }
  if (!EMAIL.test(email) || email.length > 254 || !/^\d{6,10}$/.test(code)) {
    return { ...state, error: "Enter the code from the email." };
  }
  if (!supabaseConfigured()) {
    return { ...state, error: "Sign-in isn't configured for this environment." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (error) {
    audit("auth.code.failed", { ip, account });
    return { ...state, error: "That code didn't match or has expired." };
  }

  clearRateLimit(accountKey);
  audit("auth.code.ok", { ip, account });
  redirect("/rep/login/password");
}

// Step three: the new password. Only a session that proved the email address
// in the last few minutes may set one.
export async function setPassword(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!supabaseConfigured()) redirect("/rep/login");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/rep/login");
  if (!(await provedEmailRecently(supabase))) redirect("/rep/login?reason=confirm");

  if (!rateLimit(`password:${user.id}`, SIGN_IN_LIMITS.perAccount).ok) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }
  if (password.length < 12 || password.length > 256) {
    return { error: "Use at least 12 characters." };
  }
  if (password !== confirm) return { error: "Those two passwords don't match." };
  const local = (user.email ?? "").split("@")[0].toLowerCase();
  if (local.length >= 4 && password.toLowerCase().includes(local)) {
    return { error: "Don't build the password from your email address." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      error:
        error.code === "same_password"
          ? "Choose a password you haven't used here before."
          : error.code === "weak_password"
            ? "That password is too easy to guess. Try a longer one."
            : "That password couldn't be saved. Try again.",
    };
  }

  audit("auth.password.set", { user: user.id });
  redirect("/rep");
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
