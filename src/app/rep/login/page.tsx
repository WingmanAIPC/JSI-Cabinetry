import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MfaForm, SignInForm, SignOutLink } from "@/components/auth/auth-forms";
import { AuthNotice, AuthScreen } from "@/components/auth/auth-screen";
import { getAuthState } from "@/lib/rep/session";
import { IDLE_LOCK_MINUTES } from "@/lib/security/policy";
import { safeNextPath } from "@/lib/security/redirect";

export const metadata: Metadata = { title: "Sign in" };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RepLoginPage(props: PageProps<"/rep/login">) {
  const query = await props.searchParams;
  const next = safeNextPath(first(query.next), "/rep");
  const idle = first(query.reason) === "idle";
  const reconfirm = first(query.reason) === "confirm";
  const state = await getAuthState();

  if (state.status === "ok") {
    if (!(state.session.preview && idle)) redirect(next);
    return (
      <AuthScreen
        eyebrow="Rep Portal"
        title="Session locked"
        lead={`Locked after ${IDLE_LOCK_MINUTES} minutes without activity.`}
      >
        <AuthNotice>
          In production this screen asks for your password again. The local preview identity
          has no password, so it simply reopens.
        </AuthNotice>
        <Link
          href="/rep"
          className="flex h-12 w-full items-center justify-center rounded-full bg-navy text-sm font-semibold tracking-wide text-ivory"
        >
          Reopen the portal
        </Link>
      </AuthScreen>
    );
  }

  if (state.status === "needs-mfa") {
    return (
      <AuthScreen
        eyebrow="Rep Portal"
        title="One more step"
        lead="Open your authenticator app and enter the current code for JSI Cabinetry."
      >
        <MfaForm area="rep" next={next} />
      </AuthScreen>
    );
  }

  if (state.status === "forbidden") {
    return (
      <AuthScreen
        eyebrow="Rep Portal"
        title="No portal access yet"
        lead="You're signed in, but this account hasn't been assigned a territory."
      >
        <AuthNotice>
          Ask your regional sales manager to add <strong>{state.email}</strong> to the rep
          roster. Nothing in the portal is visible until that&apos;s done.
        </AuthNotice>
        <SignOutLink area="rep" label="Sign in with a different account" />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      eyebrow="Rep Portal"
      title="Sign in"
      lead="Accounts, quotes, orders and service for your territory — one place, built for the road."
    >
      {idle ? (
        <AuthNotice>
          Locked after {IDLE_LOCK_MINUTES} minutes without activity. Sign in to pick up where
          you left off.
        </AuthNotice>
      ) : null}
      {reconfirm ? (
        <AuthNotice>
          For your security, setting a password needs a fresh code. Enter your email, leave
          the password blank, and press Sign in.
        </AuthNotice>
      ) : null}
      {state.status === "unconfigured" ? (
        <AuthNotice>
          Sign-in isn&apos;t connected in this environment yet. Add the Supabase keys to enable it.
        </AuthNotice>
      ) : null}
      <SignInForm area="rep" next={next} />
    </AuthScreen>
  );
}
