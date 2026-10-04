"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Dialog } from "radix-ui";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  EllipsisVertical,
  Info,
  LockKeyhole,
  Navigation,
  Phone,
  Share,
  SquarePlus,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { clock, initials, money } from "@/lib/rep/format";
import type { TourFacts } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const APP_ICON = "/images/rep/icon-192.png";

type Step = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  art: React.ReactNode;
  extra?: React.ReactNode;
};

type Platform = "ios" | "android" | "desktop" | "installed";

const noop = () => () => {};

function detectPlatform(): Platform {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  const agent = navigator.userAgent;
  // iPadOS reports itself as a Mac; the touch points give it away.
  if (/iPad|iPhone|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) {
    return "ios";
  }
  if (/Android/.test(agent)) return "android";
  return "desktop";
}

// The browser is only known on the client. Reading it through an external
// store keeps the server render and the first client render identical.
function usePlatform() {
  return useSyncExternalStore<Platform | null>(noop, detectPlatform, () => null);
}

function delay(index: number): React.CSSProperties {
  return { "--i": index } as React.CSSProperties;
}

/* ---------------------------------------------------------------- artwork */

function Glass({
  className,
  style,
  children,
}: {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-3xl bg-ivory text-navy shadow-[0_24px_48px_-20px_rgba(0,0,0,0.55)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function AppIcon({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={APP_ICON}
      alt=""
      width={96}
      height={96}
      className={cn("rounded-[26%] ring-1 ring-ivory/25", className)}
    />
  );
}

function WelcomeArt({ facts }: { facts: TourFacts }) {
  const chips =
    facts.role === "manager"
      ? [`${facts.reps} reps`, `${facts.dealers} dealers`]
      : [facts.territory, `${facts.dealers} dealers`];
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <span
          aria-hidden
          className="tour-glow absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(245,244,241,0.28),transparent_68%)]"
        />
        <AppIcon className="rep-pop relative size-28 shadow-[0_26px_50px_-14px_rgba(0,0,0,0.7)]" />
      </div>
      <ul className="mt-9 flex flex-wrap justify-center gap-2">
        {chips.filter(Boolean).map((chip, index) => (
          <li
            key={chip}
            style={delay(index + 4)}
            className="rep-rise rounded-full border border-ivory/20 bg-ivory/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-ivory/90"
          >
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}

const stopLabel = { next: "Up next", now: "Happening now", done: "On your route" };

function TodayArt({ facts }: { facts: TourFacts }) {
  const stop = facts.stop;
  return (
    <div className="w-full max-w-[19rem]">
      <Glass className="rep-rise p-4" style={delay(1)}>
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
          <span className="relative flex size-2">
            <span className="rep-ping absolute inset-0 rounded-full bg-[#2f7d57] opacity-0" />
            <span className="relative size-2 rounded-full bg-[#2f7d57]" />
          </span>
          {stop ? `${stopLabel[stop.state]} · ${clock(stop.time)}` : "Your route"}
        </p>
        <p className="mt-2 font-heading text-xl leading-tight tracking-tight">
          {stop?.name ?? "Your next stop"}
        </p>
        <p className="mt-0.5 text-xs text-navy/55">{stop?.kind ?? "Showroom visit"}</p>
        <div className="mt-3.5 flex gap-2">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-navy/15 px-3 text-[11px] font-semibold">
            <Phone className="size-3" aria-hidden />
            Call
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-navy px-3 text-[11px] font-semibold text-ivory">
            <Navigation className="size-3" aria-hidden />
            Directions
          </span>
        </div>
      </Glass>
      <div
        style={delay(4)}
        className="rep-rise mx-3 mt-2.5 flex items-center gap-3 rounded-2xl border border-ivory/15 bg-ivory/10 px-3.5 py-3 backdrop-blur"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f6ebd3] text-[#774a09]">
          <TriangleAlert className="size-3.5" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold text-ivory">
            {facts.alert?.title ?? "Nothing needs you right now"}
          </span>
          <span className="block text-[11px] text-ivory/60">
            {facts.alerts > 1 ? `and ${facts.alerts - 1} more that need you` : "Needs you"}
          </span>
        </span>
      </div>
    </div>
  );
}

const briefRows: { icon: LucideIcon; tone: string; text: string }[] = [
  { icon: CircleCheck, tone: "bg-[#e5efe8] text-[#1f5137]", text: "Purchases against last year" },
  { icon: TriangleAlert, tone: "bg-[#f6ebd3] text-[#774a09]", text: "Quotes about to expire" },
  { icon: Info, tone: "bg-[#e3e9f1] text-navy", text: "Displays on their showroom floor" },
];

function BriefArt({ facts }: { facts: TourFacts }) {
  return (
    <Glass className="rep-rise w-full max-w-[19rem] p-4" style={delay(1)}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
        Visit brief
      </p>
      <p className="mt-1.5 font-heading text-xl leading-tight tracking-tight">
        {facts.stop?.name ?? "Every dealer"}
      </p>
      <ul className="mt-3.5 space-y-2.5">
        {briefRows.map((row, index) => (
          <li key={row.text} style={delay(index + 3)} className="rep-rise flex items-center gap-2.5">
            <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", row.tone)}>
              <row.icon className="size-3" aria-hidden />
            </span>
            <span className="text-[13px] text-navy/80">{row.text}</span>
          </li>
        ))}
      </ul>
    </Glass>
  );
}

function PipelineArt({ facts }: { facts: TourFacts }) {
  const track = ["Processing", "Picking", "Shipped", "Delivered"];
  return (
    <div className="w-full max-w-[19rem] space-y-2.5">
      <Glass className="rep-rise flex items-center justify-between gap-3 p-4" style={delay(1)}>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
            Open pipeline
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{money(facts.pipelineValue)}</p>
          <p className="text-[11px] text-navy/55">{facts.pipelineCount} quotes in play</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#f6ebd3] px-2.5 py-1 text-[11px] font-semibold text-[#774a09]">
          <Clock className="size-3" aria-hidden />
          Expiring first
        </span>
      </Glass>
      <Glass className="rep-rise p-4" style={delay(3)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
            Orders in flight
          </p>
          <p className="text-[11px] font-semibold text-navy/70">
            {facts.ordersInFlight}
            {facts.ordersBlocked ? ` · ${facts.ordersBlocked} held up` : ""}
          </p>
        </div>
        <ol className="mt-3 grid grid-cols-4 gap-1.5">
          {track.map((step, index) => (
            <li key={step}>
              <span className="block h-1.5 overflow-hidden rounded-full bg-navy/10">
                {index < 3 ? (
                  <span
                    className={cn(
                      "rep-fill block h-full rounded-full",
                      index === 2 ? "bg-[#c98a2b]" : "bg-navy",
                    )}
                    style={{ "--delay": `${0.5 + index * 0.22}s` } as React.CSSProperties}
                  />
                ) : null}
              </span>
              <span className="mt-1.5 block text-[9px] font-medium text-navy/55">{step}</span>
            </li>
          ))}
        </ol>
      </Glass>
    </div>
  );
}

function TeamArt({ facts }: { facts: TourFacts }) {
  return (
    <Glass className="rep-rise w-full max-w-[19rem] p-4" style={delay(1)}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
        Team · year to date
      </p>
      <ul className="mt-3 space-y-3">
        {facts.team.map((rep, index) => {
          const ahead = rep.aheadPts >= 0;
          return (
            <li key={rep.name} style={delay(index + 2)} className="rep-rise">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="truncate font-semibold">{rep.name}</span>
                <span
                  className={cn(
                    "shrink-0 text-[11px] font-semibold tabular-nums",
                    ahead ? "text-[#1f5137]" : "text-[#962a22]",
                  )}
                >
                  {ahead ? "+" : "−"}
                  {Math.abs(rep.aheadPts).toFixed(1)} pts
                </span>
              </div>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-navy/10">
                <span
                  className="rep-fill block h-full rounded-full bg-navy"
                  style={
                    {
                      width: `${Math.min(100, rep.pct)}%`,
                      "--delay": `${0.45 + index * 0.12}s`,
                    } as React.CSSProperties
                  }
                />
              </span>
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}

const exceptionChips = ["Credit holds", "Backorders", "Claims to sign off", "Overdue visits"];

function ExceptionsArt({ facts }: { facts: TourFacts }) {
  return (
    <div className="w-full max-w-[19rem]">
      <Glass className="rep-rise flex items-start gap-3 p-4" style={delay(1)}>
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f8e2df] text-[#962a22]">
          <TriangleAlert className="size-3.5" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-snug">
            {facts.alert?.title ?? "Nothing needs a decision"}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-navy/55">
            {facts.alert?.detail ?? "All territories are clear"}
          </span>
        </span>
      </Glass>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {exceptionChips.map((chip, index) => (
          <li
            key={chip}
            style={delay(index + 3)}
            className="rep-rise rounded-full border border-ivory/20 bg-ivory/10 px-3 py-1.5 text-[11px] font-semibold text-ivory/85"
          >
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DrillArt({ facts }: { facts: TourFacts }) {
  return (
    <div className="w-full max-w-[19rem] space-y-2.5">
      <ul className="flex justify-center gap-2">
        {facts.team.slice(0, 4).map((rep, index) => (
          <li key={rep.name} style={delay(index + 1)} className="rep-pop flex flex-col items-center gap-1.5">
            <span
              className={cn(
                "flex size-12 items-center justify-center rounded-full text-xs font-semibold tracking-wide",
                index === 0 ? "bg-ivory text-navy ring-4 ring-ivory/25" : "bg-ivory/15 text-ivory",
              )}
            >
              {initials(rep.name)}
            </span>
            <span className="text-[10px] font-medium text-ivory/70">{rep.name.split(" ")[0]}</span>
          </li>
        ))}
      </ul>
      <Glass className="rep-rise p-4" style={delay(6)}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/50">
          {facts.team[0]?.territory ?? "Territory"}
        </p>
        <p className="mt-1 font-heading text-lg leading-tight tracking-tight">
          {facts.team[0] ? `${facts.team[0].name.split(" ")[0]}'s book` : "Any rep's book"}
        </p>
        <p className="mt-1 text-[12px] text-navy/60">
          Every dealer, with their quotes, orders and claims.
        </p>
      </Glass>
    </div>
  );
}

function InstallArt({ installed }: { installed: boolean }) {
  return (
    <div
      aria-hidden
      className="rep-rise relative w-[13.5rem] rounded-t-[2.25rem] border border-b-0 border-ivory/20 bg-ivory/[0.07] px-5 pb-0 pt-6"
      style={delay(1)}
    >
      <span className="absolute left-1/2 top-2.5 h-1.5 w-14 -translate-x-1/2 rounded-full bg-ivory/20" />
      <ul className="grid grid-cols-4 gap-x-3 gap-y-3.5 pb-6">
        {Array.from({ length: 8 }, (_, index) =>
          index === 5 ? (
            <li key={index} className="flex flex-col items-center gap-1">
              <span className="relative block">
                <AppIcon className="tour-drop size-9 shadow-[0_10px_18px_-6px_rgba(0,0,0,0.7)]" />
                {installed ? (
                  <span className="rep-pop absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-[#2f7d57] text-ivory" style={delay(14)}>
                    <Check className="size-2.5" />
                  </span>
                ) : null}
              </span>
              <span className="text-[7px] font-semibold tracking-wide text-ivory/90">JSI Reps</span>
            </li>
          ) : (
            <li key={index} className="flex flex-col items-center gap-1">
              <span className="block size-9 rounded-[26%] bg-ivory/[0.12]" />
              <span className="block h-1 w-5 rounded-full bg-ivory/10" />
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

const installSteps: Record<"ios" | "android", { icon: LucideIcon; text: React.ReactNode }[]> = {
  ios: [
    {
      icon: Share,
      text: (
        <>
          Tap <strong>Share</strong> in your browser. On newer iPhones it sits under <strong>···</strong>.
        </>
      ),
    },
    {
      icon: SquarePlus,
      text: (
        <>
          Scroll down and choose <strong>Add to Home Screen</strong>.
        </>
      ),
    },
    {
      icon: Check,
      text: (
        <>
          Tap <strong>Add</strong>. JSI Reps lands next to your other apps.
        </>
      ),
    },
  ],
  android: [
    {
      icon: EllipsisVertical,
      text: (
        <>
          Tap the <strong>⋮</strong> menu at the top of Chrome.
        </>
      ),
    },
    {
      icon: SquarePlus,
      text: (
        <>
          Choose <strong>Add to Home screen</strong>, then <strong>Install</strong>.
        </>
      ),
    },
    {
      icon: Check,
      text: <>JSI Reps lands next to your other apps.</>,
    },
  ],
};

function InstallSteps({ platform }: { platform: Platform | null }) {
  const [choice, setChoice] = useState<"ios" | "android" | null>(null);
  const device = choice ?? (platform === "android" ? "android" : "ios");

  if (platform === "installed") {
    return (
      <p className="mt-4 flex items-center gap-2.5 rounded-2xl border border-ivory/15 bg-ivory/10 px-4 py-3 text-sm text-ivory/90">
        <CircleCheck className="size-4 shrink-0 text-[#8fd0ab]" aria-hidden />
        You opened this from your home screen, so you&apos;re already set.
      </p>
    );
  }

  return (
    <div className="mt-4">
      {platform === "desktop" || platform === null ? (
        <div
          role="group"
          aria-label="Phone type"
          className="mb-3 inline-flex rounded-full border border-ivory/15 bg-ivory/[0.07] p-1"
        >
          {(["ios", "android"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={device === item}
              onClick={() => setChoice(item)}
              className={cn(
                "h-8 rounded-full px-3.5 text-xs font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
                device === item ? "bg-ivory text-navy" : "text-ivory/70 hover:text-ivory",
              )}
            >
              {item === "ios" ? "iPhone" : "Android"}
            </button>
          ))}
        </div>
      ) : null}
      <ol key={device} className="space-y-2">
        {installSteps[device].map((step, index) => (
          <li
            key={index}
            style={delay(index)}
            className="rep-rise flex items-center gap-3 rounded-2xl border border-ivory/[0.12] bg-ivory/[0.07] px-3.5 py-2.5"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ivory text-navy">
              <step.icon className="size-4" aria-hidden />
            </span>
            <span className="text-[13px] leading-snug text-ivory/85 [&_strong]:font-semibold [&_strong]:text-ivory">
              {step.text}
            </span>
          </li>
        ))}
      </ol>
      {platform === "desktop" ? (
        <p className="mt-3 text-xs leading-relaxed text-ivory/55">
          Open the portal on your phone and follow these steps there.
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ steps */

function buildSteps(
  facts: TourFacts,
  platform: Platform | null,
  idleMinutes: number,
  solo: boolean,
): Step[] {
  const name = facts.firstName ? `, ${facts.firstName}` : "";
  const install: Step = {
    id: "install",
    eyebrow: solo ? "Your own rep app" : "One last thing",
    title: platform === "installed" ? "It's on your home screen" : "Put it on your home screen",
    body:
      platform === "installed"
        ? "One tap opens the portal full screen, like any other app."
        : "Then one tap opens it full screen, like any other app. No app store, nothing to update.",
    art: <InstallArt installed={platform === "installed"} />,
    extra: (
      <>
        <InstallSteps platform={platform} />
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ivory/50">
          <LockKeyhole className="size-3 shrink-0" aria-hidden />
          It still asks you to sign in, and locks itself after {idleMinutes} minutes idle.
        </p>
      </>
    ),
  };

  if (facts.role === "manager") {
    return [
      {
        id: "welcome",
        eyebrow: "JSI Rep Portal",
        title: `Welcome${name}.`,
        body: `Every territory on one screen: ${facts.reps} reps and ${facts.dealers} dealers. Here's a quick look around.`,
        art: <WelcomeArt facts={facts} />,
      },
      {
        id: "team",
        eyebrow: "Team",
        title: "See the whole team at a glance",
        body: "Who's ahead of plan, who's behind, and by how much. The team is ranked by pace, not by size of territory.",
        art: <TeamArt facts={facts} />,
      },
      {
        id: "exceptions",
        eyebrow: "Needs a decision",
        title: "Problems come to you",
        body: "Credit holds, backorders, claims and neglected accounts roll up from every territory, most urgent first.",
        art: <ExceptionsArt facts={facts} />,
      },
      {
        id: "drill",
        eyebrow: "Accounts",
        title: "Open any rep's book",
        body: "Tap a rep to see their dealers. Each account opens to its quotes, orders, claims and visit history.",
        art: <DrillArt facts={facts} />,
      },
      install,
    ];
  }

  return [
    {
      id: "welcome",
      eyebrow: "JSI Rep Portal",
      title: `Welcome${name}.`,
      body: `Your territory, in your pocket: ${facts.dealers} dealers across ${facts.territory}. Here's a quick look around.`,
      art: <WelcomeArt facts={facts} />,
    },
    {
      id: "today",
      eyebrow: "Today",
      title: "Start every day here",
      body: "Your next stop, with a call and directions one tap away, and the short list of things that need you.",
      art: <TodayArt facts={facts} />,
    },
    {
      id: "accounts",
      eyebrow: "Accounts",
      title: "Walk in prepared",
      body: "Every dealer has a visit brief built from their orders, quotes, claims and displays. Read it in the parking lot.",
      art: <BriefArt facts={facts} />,
    },
    {
      id: "pipeline",
      eyebrow: "Pipeline · Orders · Service",
      title: "Nothing slips",
      body: "Quotes about to expire, orders that are held up and open claims rise to the top on their own.",
      art: <PipelineArt facts={facts} />,
    },
    install,
  ];
}

/* ------------------------------------------------------------------- tour */

function Tour({
  facts,
  idleMinutes,
  startAt,
  onClose,
}: {
  facts: TourFacts;
  idleMinutes: number;
  startAt: "start" | "install";
  onClose: () => void;
}) {
  const platform = usePlatform();
  const solo = startAt === "install";
  const steps = buildSteps(facts, platform, idleMinutes, solo);
  const [index, setIndex] = useState(solo ? steps.length - 1 : 0);
  const [direction, setDirection] = useState(1);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const step = steps[index];
  const first = index === 0;
  const last = index === steps.length - 1;

  const go = (next: number) => {
    if (next < 0 || next >= steps.length || next === index) return;
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };

  return (
    <div
      data-tour-root
      tabIndex={-1}
      className="relative flex h-full flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] outline-none"
      onKeyDown={(event) => {
        if (solo) return;
        if (event.key === "ArrowRight") go(index + 1);
        if (event.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(122,132,144,0.38),transparent_70%)]" />
        <div className="absolute -bottom-32 -right-20 size-80 rounded-full bg-[radial-gradient(circle,rgba(107,79,58,0.4),transparent_70%)]" />
      </div>

      <header className="flex h-14 shrink-0 items-center gap-4 px-5">
        {solo ? (
          <span className="flex-1" />
        ) : (
          <ol className="flex flex-1 gap-1.5" aria-label={`Step ${index + 1} of ${steps.length}`}>
            {steps.map((item, position) => (
              <li key={item.id} className="h-1 flex-1 overflow-hidden rounded-full bg-ivory/15">
                {position <= index ? (
                  <span
                    className={cn(
                      "block h-full rounded-full bg-ivory",
                      position === index && "tour-progress",
                    )}
                  />
                ) : null}
              </li>
            ))}
          </ol>
        )}
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 rounded-full px-2 py-1.5 text-xs font-semibold text-ivory/60 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
        >
          {last ? "Close" : "Skip"}
        </button>
      </header>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-6"
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current = { x: point.clientX, y: point.clientY };
        }}
        onTouchEnd={(event) => {
          const from = touch.current;
          touch.current = null;
          if (!from || solo) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - from.x;
          const dy = point.clientY - from.y;
          if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          key={step.id}
          className="tour-step flex flex-1 flex-col"
          style={{ "--tour-dir": direction } as React.CSSProperties}
        >
          <div
            className={cn(
              "flex flex-1 justify-center py-5",
              step.id === "install" ? "min-h-[9.5rem] items-end" : "min-h-[14.5rem] items-center",
            )}
          >
            {step.art}
          </div>
          <div aria-live="polite" className="pb-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ivory/50">
              {step.eyebrow}
            </p>
            <Dialog.Title className="mt-2 font-heading text-[1.85rem] leading-[1.1] tracking-tight text-ivory">
              {step.title}
            </Dialog.Title>
            <Dialog.Description className="mt-2.5 text-[15px] leading-relaxed text-ivory/70">
              {step.body}
            </Dialog.Description>
            {step.extra}
          </div>
        </div>
      </div>

      <footer className="shrink-0 px-6 pb-5 pt-4">
        <div className="flex items-center gap-3">
          {!first && !solo ? (
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous step"
              className="rep-press flex size-14 shrink-0 items-center justify-center rounded-full border border-ivory/20 text-ivory hover:bg-ivory/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => (last ? onClose() : go(index + 1))}
            className="rep-press flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-ivory text-[15px] font-semibold text-navy shadow-[0_14px_30px_-12px_rgba(0,0,0,0.6)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
          >
            {last ? (
              solo ? "Done" : facts.role === "manager" ? "Open the team view" : "Open my day"
            ) : first ? (
              "Show me around"
            ) : (
              "Next"
            )}
            {last ? null : <ArrowRight className="size-4" aria-hidden />}
          </button>
        </div>
      </footer>
    </div>
  );
}

// The welcome tour. On a first visit it is part of the server-rendered page,
// so the dashboard never flashes underneath; replays animate in over it.
export function Onboarding({
  open,
  instant,
  startAt,
  facts,
  idleMinutes,
  onClose,
}: {
  open: boolean;
  instant: boolean;
  startAt: "start" | "install";
  facts: TourFacts;
  idleMinutes: number;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? null : onClose())}>
      <Dialog.Overlay
        data-animate={!instant}
        className="tour-backdrop fixed inset-0 z-[70] bg-navy lg:bg-navy/75 lg:backdrop-blur-md"
      />
      <Dialog.Content
        ref={panel}
        data-animate={!instant}
        onOpenAutoFocus={(event) => {
          // Land focus on the tour itself, not a button: arrow keys work at once
          // and no focus ring flashes on arrival.
          event.preventDefault();
          panel.current?.querySelector<HTMLElement>("[data-tour-root]")?.focus();
        }}
        className="tour-panel fixed inset-0 z-[71] overflow-hidden bg-navy text-ivory outline-none lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-[min(49rem,calc(100dvh-3rem))] lg:w-[25.5rem] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-[2.25rem] lg:shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] lg:ring-1 lg:ring-ivory/10"
      >
        <Tour facts={facts} idleMinutes={idleMinutes} startAt={startAt} onClose={onClose} />
      </Dialog.Content>
    </Dialog.Root>
  );
}
