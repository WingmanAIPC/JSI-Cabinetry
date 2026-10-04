import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MfaForm, SetPasswordForm, SignOutLink } from "@/components/auth/auth-forms";
import { AuthScreen } from "@/components/auth/auth-screen";
import { EMAIL_PROOF_MINUTES, provedEmailRecently } from "@/lib/auth/email-proof";
import { supabaseConfigured } from "@/lib/supabase/cookies";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Create your password" };

// Reached straight after the emailed code is accepted. It opens only for a
// session that proved the email address in the last few minutes; anyone else
// is sent back to ask for a fresh code.
export default async function SetPasswordPage() {
  if (!supabaseConfigured()) redirect("/rep/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/rep/login");
  if (!(await provedEmailRecently(supabase))) redirect("/rep/login?reason=confirm");

  // An enrolled second factor still has to be presented before the password changes.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    return (
      <AuthScreen
        eyebrow="Rep Portal"
        title="One more step"
        lead="Open your authenticator app and enter the current code for JSI Cabinetry."
      >
        <MfaForm area="rep" next="/rep" then="password" />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      eyebrow="Rep Portal"
      title="Create your password"
      lead={`Your email is confirmed. Choose the password you'll sign in with from now on. This step stays open for ${EMAIL_PROOF_MINUTES} minutes.`}
    >
      <SetPasswordForm />
      <div className="mt-5 grid">
        <SignOutLink area="rep" label="Cancel and sign out" />
      </div>
    </AuthScreen>
  );
}
