import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MfaForm, SignInForm, SignOutLink } from "@/components/auth/auth-forms";
import { AuthNotice, AuthScreen } from "@/components/auth/auth-screen";
import { getAuthState } from "@/lib/rep/session";
import { safeNextPath } from "@/lib/security/redirect";
import { isAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminLoginPage(props: PageProps<"/admin/login">) {
  const query = await props.searchParams;
  const next = safeNextPath(first(query.next), "/admin");
  if (await isAdmin()) redirect(next);

  const state = await getAuthState();

  if (state.status === "needs-mfa") {
    return (
      <AuthScreen
        eyebrow="Site admin"
        title="One more step"
        lead="Open your authenticator app and enter the current code for JSI Cabinetry."
      >
        <MfaForm area="admin" next={next} />
      </AuthScreen>
    );
  }

  const signedInWithoutAccess =
    state.status === "forbidden" || (state.status === "ok" && !state.session.preview);
  if (signedInWithoutAccess) {
    return (
      <AuthScreen
        eyebrow="Site admin"
        title="No admin access"
        lead="You're signed in, but this account isn't a site administrator."
      >
        <AuthNotice>An existing administrator has to grant access.</AuthNotice>
        <SignOutLink area="admin" label="Sign in with a different account" />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      eyebrow="Site admin"
      title="Sign in"
      lead="Leads, dealers, catalog and gallery for the public site."
    >
      <SignInForm area="admin" next={next} allowSignUp={process.env.ADMIN_ALLOW_SIGNUP === "1"} />
    </AuthScreen>
  );
}
