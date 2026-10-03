import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Fingerprint, LockKeyhole, TimerReset } from "lucide-react";
import { IDLE_LOCK_MINUTES } from "@/lib/security/policy";

const assurances = [
  { icon: LockKeyhole, text: "Encrypted in transit, with session tokens page scripts can't read" },
  { icon: Fingerprint, text: "Two-factor sign-in with any authenticator app" },
  { icon: TimerReset, text: `Locks itself after ${IDLE_LOCK_MINUTES} minutes without a touch` },
];

// The sign-in frame shared by the rep portal and the site admin.
export function AuthScreen({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-ivory lg:grid-cols-[1.1fr_1fr]">
      <div className="relative isolate flex min-h-[15.5rem] flex-col justify-between overflow-hidden bg-navy px-6 pb-10 pt-[calc(1.25rem+env(safe-area-inset-top))] text-ivory lg:min-h-dvh lg:p-12">
        <Image
          src="/images/home/amesbury.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="-z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/70 to-navy/95 lg:bg-gradient-to-tr lg:from-navy lg:via-navy/80 lg:to-navy/45" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/jsi-icon.png"
              alt=""
              width={32}
              height={24}
              className="h-6 w-auto brightness-0 invert"
            />
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-[0.18em]">JSI</span>
              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-ivory/60">
                Cabinetry
              </span>
            </span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory/70 transition-colors hover:text-ivory"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Main site
          </Link>
        </div>
        <div className="mt-10 max-w-md lg:mt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-ivory/55">
            {eyebrow}
          </p>
          <p className="mt-3 font-heading text-[2rem] leading-[1.1] tracking-tight lg:text-5xl">
            Your territory, in your pocket.
          </p>
          <ul className="mt-8 hidden space-y-3 lg:block">
            {assurances.map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-sm text-ivory/75">
                <item.icon className="mt-0.5 size-4 shrink-0 text-ivory/55" aria-hidden />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative -mt-6 flex flex-col rounded-t-[28px] bg-ivory px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-8 lg:mt-0 lg:justify-center lg:rounded-none lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <h1 className="font-heading text-3xl tracking-tight text-navy">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy/60">{lead}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-[11px] text-navy/45 lg:hidden">
            <LockKeyhole className="size-3" aria-hidden />
            Encrypted connection · locks after {IDLE_LOCK_MINUTES} min idle
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 rounded-2xl border border-navy/10 bg-white/70 px-4 py-3 text-sm leading-relaxed text-navy/75">
      {children}
    </p>
  );
}
