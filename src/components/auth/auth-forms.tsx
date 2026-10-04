"use client";

import { useActionState, useState } from "react";
import { ArrowRight, CircleAlert, CircleCheck, LogOut, MailCheck } from "lucide-react";
import {
  setPassword,
  signIn,
  signOut,
  signUp,
  verifyEmailCode,
  verifyMfa,
  type AuthFormState,
} from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

type Area = "rep" | "admin";

const field =
  "rep-field mt-1.5 w-full rounded-2xl border border-navy/15 bg-white px-4 py-3 text-navy outline-none transition-shadow placeholder:text-navy/30 focus-visible:border-navy/40 focus-visible:ring-4 focus-visible:ring-navy/10";
const label = "text-xs font-semibold uppercase tracking-[0.14em] text-navy/55";
const submit =
  "group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold tracking-wide text-ivory shadow-[0_10px_24px_rgba(11,31,58,0.22)] transition-[transform,background-color,box-shadow] duration-500 hover:-translate-y-0.5 hover:bg-[#152a47] disabled:pointer-events-none disabled:opacity-60";

function Feedback({ state }: { state: AuthFormState }) {
  if (state?.error) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl bg-[#f8e2df] px-3.5 py-2.5 text-sm text-[#962a22]"
      >
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {state.error}
      </p>
    );
  }
  if (state?.notice) {
    return (
      <p
        role="status"
        className="flex items-start gap-2 rounded-2xl bg-[#e5efe8] px-3.5 py-2.5 text-sm text-[#1f5137]"
      >
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        {state.notice}
      </p>
    );
  }
  return null;
}

export function SignInForm({
  area,
  next,
  allowSignUp = false,
}: {
  area: Area;
  next: string;
  allowSignUp?: boolean;
}) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [signInState, signInAction, signingIn] = useActionState(signIn, undefined);
  const [signUpState, signUpAction, signingUp] = useActionState(signUp, undefined);
  // Lets "use a different email" step back out of the code screen.
  const [backToEmail, setBackToEmail] = useState(false);
  const creating = allowSignUp && mode === "up";
  const pending = signingIn || signingUp;
  // The rep portal sets passwords by emailed code, so its password may be left blank.
  const codeFlow = area === "rep";

  if (codeFlow && signInState?.step === "code" && signInState.email && !backToEmail) {
    return (
      <CodeForm
        email={signInState.email}
        resend={signInAction}
        resending={signingIn}
        onChangeEmail={() => setBackToEmail(true)}
      />
    );
  }

  return (
    <form
      action={
        creating
          ? signUpAction
          : (formData) => {
              setBackToEmail(false);
              signInAction(formData);
            }
      }
      className="grid grid-cols-1 gap-4"
    >
      <input type="hidden" name="area" value={area} />
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className={label}>
          Work email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={creating ? "new-password" : "current-password"}
          required={!codeFlow}
          minLength={creating ? 12 : 8}
          maxLength={256}
          aria-describedby={codeFlow ? "password-hint" : undefined}
          className={field}
        />
        {codeFlow ? (
          <p id="password-hint" className="mt-2 text-xs leading-relaxed text-navy/55">
            First time here, or forgot it? Leave this blank and press Sign in. We&apos;ll email
            you a code to set a password.
          </p>
        ) : null}
      </div>
      <Feedback state={creating ? signUpState : signInState} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Checking…" : creating ? "Create account" : "Sign in"}
        <ArrowRight
          className="size-4 transition-transform duration-500 group-hover:translate-x-0.5"
          aria-hidden
        />
      </button>
      {allowSignUp ? (
        <button
          type="button"
          onClick={() => setMode(creating ? "in" : "up")}
          className="justify-self-center text-sm text-navy/55 underline-offset-4 hover:text-navy hover:underline"
        >
          {creating ? "Have an account? Sign in" : "First time here? Create the admin account"}
        </button>
      ) : null}
    </form>
  );
}

// The code step of setting a password. The wording never says whether the
// address has an account: the same screen follows every request.
function CodeForm({
  email,
  resend,
  resending,
  onChangeEmail,
}: {
  email: string;
  resend: (formData: FormData) => void;
  resending: boolean;
  onChangeEmail: () => void;
}) {
  const [state, action, pending] = useActionState(verifyEmailCode, undefined);

  return (
    <div className="grid grid-cols-1 gap-4">
      <p className="flex items-start gap-2.5 rounded-2xl border border-navy/10 bg-white/70 px-4 py-3 text-sm leading-relaxed text-navy/75">
        <MailCheck className="mt-0.5 size-4 shrink-0 text-navy/55" aria-hidden />
        <span>
          If <strong className="break-all font-semibold text-navy">{email}</strong> has portal
          access, a code is on its way. It can take a minute.
        </span>
      </p>
      <form action={action} className="grid grid-cols-1 gap-4">
        <input type="hidden" name="email" value={email} />
        <div>
          <label htmlFor="email-code" className={label}>
            Code from the email
          </label>
          <input
            id="email-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={12}
            required
            autoFocus
            placeholder="000000"
            className={cn(field, "text-center text-2xl font-semibold tracking-[0.35em]")}
          />
        </div>
        <Feedback state={state} />
        <button type="submit" disabled={pending} className={submit}>
          {pending ? "Checking…" : "Continue"}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </form>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-navy/55">
        <form action={resend}>
          <input type="hidden" name="area" value="rep" />
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="password" value="" />
          <button
            type="submit"
            disabled={resending}
            className="underline-offset-4 hover:text-navy hover:underline disabled:opacity-60"
          >
            {resending ? "Sending…" : "Send a new code"}
          </button>
        </form>
        <button
          type="button"
          onClick={onChangeEmail}
          className="underline-offset-4 hover:text-navy hover:underline"
        >
          Use a different email
        </button>
      </div>
    </div>
  );
}

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(setPassword, undefined);

  return (
    <form action={action} className="grid grid-cols-1 gap-4">
      <div>
        <label htmlFor="new-password" className={label}>
          New password
        </label>
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={256}
          autoFocus
          aria-describedby="new-password-hint"
          className={field}
        />
        <p id="new-password-hint" className="mt-2 text-xs text-navy/55">
          At least 12 characters. A few unrelated words works well.
        </p>
      </div>
      <div>
        <label htmlFor="confirm-password" className={label}>
          Type it again
        </label>
        <input
          id="confirm-password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={256}
          className={field}
        />
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Saving…" : "Save and open the portal"}
        <ArrowRight className="size-4" aria-hidden />
      </button>
    </form>
  );
}

export function MfaForm({
  area,
  next,
  then,
}: {
  area: Area;
  next: string;
  /** Where to resume afterwards when the person was part-way through another step. */
  then?: "password";
}) {
  const [state, action, pending] = useActionState(verifyMfa, undefined);

  return (
    <div className="grid grid-cols-1 gap-4">
      <form action={action} className="grid grid-cols-1 gap-4">
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="next" value={next} />
        {then ? <input type="hidden" name="then" value={then} /> : null}
        <div>
          <label htmlFor="code" className={label}>
            6-digit code
          </label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={7}
            required
            autoFocus
            placeholder="000 000"
            className={cn(field, "text-center text-2xl font-semibold tracking-[0.4em]")}
          />
        </div>
        <Feedback state={state} />
        <button type="submit" disabled={pending} className={submit}>
          {pending ? "Verifying…" : "Verify and continue"}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </form>
      <SignOutLink area={area} label="Use a different account" />
    </div>
  );
}

export function SignOutLink({ area, label: text }: { area: Area; label: string }) {
  return (
    <form action={signOut} className="justify-self-center">
      <input type="hidden" name="area" value={area} />
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 text-sm text-navy/55 underline-offset-4 hover:text-navy hover:underline"
      >
        <LogOut className="size-3.5" aria-hidden />
        {text}
      </button>
    </form>
  );
}
