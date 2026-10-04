import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Setting a password is only allowed in the minutes after the person has
// proved they own the email address with a one-time code. An ordinary signed-in
// session is not enough, so an unlocked phone can't be used to change it.
export const EMAIL_PROOF_MINUTES = 15;

const EMAIL_METHODS = new Set(["otp", "recovery", "magiclink", "invite"]);

// Call only after `getUser()` has validated the session with the identity
// provider: the methods are read from that session's token.
export async function provedEmailRecently(supabase: SupabaseClient) {
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const now = Date.now() / 1000;
  return (data?.currentAuthenticationMethods ?? []).some(
    (entry) =>
      typeof entry === "object" &&
      EMAIL_METHODS.has(entry.method) &&
      now - entry.timestamp <= EMAIL_PROOF_MINUTES * 60,
  );
}
