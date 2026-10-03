"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Fingerprint } from "lucide-react";
import { toast } from "sonner";
import { confirmMfaEnrollment, removeMfa, startMfaEnrollment } from "@/lib/auth/mfa";
import { TonePill, fieldClass } from "@/components/rep/ui";
import { cn } from "@/lib/utils";

type Setup = { factorId: string; qr: string; secret: string };

const primary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory transition-colors hover:bg-[#152a47] disabled:opacity-50";
const secondary =
  "inline-flex h-11 items-center justify-center rounded-full border border-navy/20 px-5 text-sm font-semibold text-navy transition-colors hover:border-navy/50 disabled:opacity-50";

export function MfaPanel({ factorId, preview }: { factorId: string | null; preview: boolean }) {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const [pending, start] = useTransition();

  function begin() {
    start(async () => {
      const result = await startMfaEnrollment();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setSetup(result);
    });
  }

  function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!setup) return;
    start(async () => {
      const result = await confirmMfaEnrollment({ factorId: setup.factorId, code });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setSetup(null);
      setCode("");
      toast.success("Two-factor sign-in is on");
      router.refresh();
    });
  }

  function remove() {
    if (!factorId) return;
    start(async () => {
      const result = await removeMfa({ factorId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setConfirmingRemoval(false);
      toast.success("Authenticator removed");
      router.refresh();
    });
  }

  return (
    <div className="p-5 pt-4">
      <div className="flex items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy/[0.06] text-navy">
          <Fingerprint className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">Authenticator app</p>
            <TonePill tone={factorId ? "good" : "warn"}>{factorId ? "On" : "Not set up"}</TonePill>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-navy/65">
            {factorId
              ? "Every sign-in asks for a 6-digit code from your authenticator. A stolen password alone opens nothing."
              : "Add a 6-digit code from Google Authenticator, 1Password, Authy or similar. Once it's on, a password alone can't open the portal."}
          </p>
        </div>
      </div>

      {setup ? (
        <form onSubmit={confirm} className="mt-5 rounded-2xl border border-navy/10 bg-white p-4">
          <p className="text-sm font-semibold text-navy">1. Scan this with your authenticator</p>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={setup.qr}
              alt="QR code for your authenticator app"
              className="size-40 rounded-xl bg-white p-2 ring-1 ring-navy/10"
            />
            <div className="min-w-0 text-center sm:text-left">
              <p className="text-xs text-navy/55">Can&apos;t scan? Enter this key by hand:</p>
              <p className="mt-1 break-all font-mono text-xs text-navy">{setup.secret}</p>
            </div>
          </div>
          <label htmlFor="mfa-code" className="mt-5 block text-sm font-semibold text-navy">
            2. Enter the code it shows
          </label>
          <input
            id="mfa-code"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            required
            className={cn(fieldClass, "mt-2 text-center text-xl font-semibold tracking-[0.35em]")}
          />
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={pending || code.length !== 6} className={cn(primary, "flex-1")}>
              {pending ? "Verifying…" : "Turn on"}
            </button>
            <button type="button" onClick={() => setSetup(null)} className={secondary}>
              Cancel
            </button>
          </div>
        </form>
      ) : factorId ? (
        <div className="mt-5">
          {confirmingRemoval ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-auto text-sm text-navy/70">Remove the second factor from this account?</p>
              <button type="button" onClick={remove} disabled={pending} className={secondary}>
                {pending ? "Removing…" : "Yes, remove"}
              </button>
              <button type="button" onClick={() => setConfirmingRemoval(false)} className={primary}>
                Keep it on
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmingRemoval(true)} className={secondary}>
              Remove authenticator
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5">
          <button type="button" onClick={begin} disabled={pending || preview} className={primary}>
            {pending ? "Starting…" : "Set up authenticator"}
          </button>
          {preview ? (
            <p className="mt-2 text-xs text-navy/50">
              Needs a real sign-in — unavailable to the local preview identity.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
