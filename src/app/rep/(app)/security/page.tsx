import type { Metadata } from "next";
import {
  Braces,
  Cookie,
  DatabaseZap,
  EyeOff,
  Gauge,
  KeyRound,
  LockKeyhole,
  LogOut,
  MapPinned,
  ScrollText,
  ShieldCheck,
  TimerReset,
  type LucideIcon,
} from "lucide-react";
import { MfaPanel } from "@/components/rep/mfa-panel";
import { Card, Eyebrow, PageHeader, SectionHeading, TonePill } from "@/components/rep/ui";
import { signOut } from "@/lib/auth/actions";
import { getSecondFactor, getViewer } from "@/lib/rep/data";
import { TERRITORY_TZ } from "@/lib/rep/format";
import {
  HSTS_MAX_AGE_SECONDS,
  IDLE_LOCK_MINUTES,
  SIGN_IN_LIMITS,
} from "@/lib/security/policy";

export const metadata: Metadata = { title: "Security" };

type Control = { icon: LucideIcon; title: string; detail: string };

const minutes = SIGN_IN_LIMITS.perAccount.windowMs / 60_000;

const groups: { title: string; controls: Control[] }[] = [
  {
    title: "Who gets in",
    controls: [
      {
        icon: KeyRound,
        title: "Sessions checked on every request",
        detail:
          "Each page load and each save re-validates the session with the identity provider. The cookie on its own is never trusted.",
      },
      {
        icon: Gauge,
        title: "Sign-in throttling",
        detail: `${SIGN_IN_LIMITS.perAccount.limit} tries per account and ${SIGN_IN_LIMITS.perIp.limit} per address every ${minutes} minutes. Failures all read the same, so the form never confirms which emails exist.`,
      },
      {
        icon: TimerReset,
        title: "Idle auto-lock",
        detail: `${IDLE_LOCK_MINUTES} minutes without a touch signs the device out — including when it wakes from a pocket.`,
      },
    ],
  },
  {
    title: "What they can see",
    controls: [
      {
        icon: MapPinned,
        title: "Territory scoping",
        detail:
          "Every query is filtered to the signed-in rep's territory in the data layer. A record outside it answers exactly like one that doesn't exist.",
      },
      {
        icon: DatabaseZap,
        title: "Data stays on the server",
        detail:
          "Pages are rendered server-side from a server-only data layer. Account data is not in the app's downloadable code and is never cached or indexed.",
      },
      {
        icon: Braces,
        title: "Every write is validated",
        detail:
          "Saves are origin-checked against cross-site forgery, re-authorized, length-limited and rate-limited before anything is accepted.",
      },
    ],
  },
  {
    title: "In the browser and on the wire",
    controls: [
      {
        icon: Cookie,
        title: "Script-proof session cookies",
        detail:
          "Session tokens are HttpOnly, Secure and SameSite. Page scripts — including a malicious injected one — cannot read them.",
      },
      {
        icon: ShieldCheck,
        title: "Strict content security policy",
        detail:
          "Only scripts carrying a one-time code generated for that request may run. The portal can't be framed by another site and connects only to itself.",
      },
      {
        icon: LockKeyhole,
        title: "HTTPS enforced",
        detail: `Browsers are told to refuse plain HTTP for ${Math.round(HSTS_MAX_AGE_SECONDS / 31_536_000)} years. Camera, microphone and location are switched off for the whole site.`,
      },
    ],
  },
];

const sampleEvent = `{
  "audit": true,
  "ts": "2026-10-03T14:02:11.418Z",
  "event": "auth.signin.failed",
  "area": "rep",
  "ip": "9f2c41d07be35a18",
  "account": "41be0c7733a9d2f6"
}`;

export default async function SecurityPage() {
  const [viewer, factor] = await Promise.all([getViewer(), getSecondFactor()]);
  const lastSignIn = viewer.lastSignInAt
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: TERRITORY_TZ,
      }).format(new Date(viewer.lastSignInAt))
    : null;

  const facts = [
    { label: "Signed in as", value: viewer.email },
    {
      label: "Access",
      value: viewer.role === "manager" ? "Manager — all territories" : `Rep — ${viewer.territory}`,
    },
    { label: "Last sign-in", value: lastSignIn ? `${lastSignIn} ET` : "This preview session" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Security"
        description="How this portal protects dealer and customer data — and what's protecting your own sign-in right now."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-5 lg:space-y-6">
          <Card>
            <SectionHeading title="Your session" />
            <dl className="space-y-3 px-5 pt-4">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4">
                  <dt className="shrink-0 text-xs text-navy/55">{fact.label}</dt>
                  <dd className="min-w-0 truncate text-sm font-medium text-navy">{fact.value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4">
                <dt className="text-xs text-navy/55">Second factor</dt>
                <dd>
                  <TonePill tone={factor ? "good" : "warn"}>
                    {factor ? "Verified this session" : "Not set up"}
                  </TonePill>
                </dd>
              </div>
            </dl>
            <form action={signOut} className="p-5">
              <input type="hidden" name="area" value="rep" />
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-navy/20 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-ivory"
              >
                <LogOut className="size-4" aria-hidden />
                Sign out of this device
              </button>
            </form>
          </Card>

          <Card>
            <SectionHeading title="Two-factor sign-in" />
            <MfaPanel factorId={factor?.id ?? null} preview={viewer.preview} />
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2.5">
              <EyeOff className="size-4 text-navy/60" aria-hidden />
              <h2 className="font-heading text-lg tracking-tight text-navy">If a phone goes missing</h2>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/75">
              <li>Tell your sales manager straight away.</li>
              <li>
                An administrator ends every session for the account and resets the password from
                the identity console. The phone is signed out on its next request.
              </li>
              <li>
                Nothing is left behind: portal pages are never stored on the device and there is
                no offline copy of dealer data.
              </li>
            </ol>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          {groups.map((group) => (
            <Card key={group.title}>
              <SectionHeading title={group.title} />
              <ul className="space-y-4 px-5 pb-5 pt-4">
                {group.controls.map((control) => (
                  <li key={control.title} className="flex items-start gap-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-ivory">
                      <control.icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy">{control.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-navy/65">{control.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}

          <Card className="p-5">
            <div className="flex items-center gap-2.5">
              <ScrollText className="size-4 text-navy/60" aria-hidden />
              <h2 className="font-heading text-lg tracking-tight text-navy">Audit trail</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-navy/65">
              Sign-ins, refusals, lock-outs and every write produce one structured event in the
              platform&apos;s logs, ready to stream to a monitoring system. Emails and addresses
              are stored as one-way fingerprints, never in the clear.
            </p>
            <Eyebrow className="mt-4">Example event</Eyebrow>
            <pre className="mt-2 overflow-x-auto rounded-2xl bg-navy p-4 font-mono text-[11px] leading-relaxed text-ivory/85">
              {sampleEvent}
            </pre>
          </Card>
        </div>
      </div>
    </>
  );
}
