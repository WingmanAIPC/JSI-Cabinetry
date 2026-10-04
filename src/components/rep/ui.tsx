import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/rep/types";

// Shared building blocks for the rep portal. They carry the main site's
// look: ivory ground, navy ink, soft-shadowed cards, Fraunces headings.

export const toneStyles: Record<Tone, string> = {
  good: "bg-[#e5efe8] text-[#1f5137]",
  warn: "bg-[#f6ebd3] text-[#774a09]",
  critical: "bg-[#f8e2df] text-[#962a22]",
  info: "bg-[#e3e9f1] text-navy",
  neutral: "bg-stone text-navy/70",
};

export const toneIcons: Record<Tone, LucideIcon> = {
  good: CircleCheck,
  warn: TriangleAlert,
  critical: CircleAlert,
  info: Info,
  neutral: Info,
};

export function Card({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-navy/[0.07] bg-card shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)]",
        className,
      )}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/45",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-5 pt-5 lg:pb-7 lg:pt-10">
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-1.5 font-heading text-[1.75rem] leading-tight tracking-tight text-navy lg:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-navy/60">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </header>
  );
}

export function SectionHeading({
  title,
  href,
  action = "View all",
  count,
}: {
  title: string;
  href?: string;
  action?: string;
  count?: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 pt-5">
      <h2 className="font-heading text-lg tracking-tight text-navy">
        {title}
        {typeof count === "number" ? (
          <span className="ml-2 align-middle font-sans text-xs font-semibold text-navy/40">
            {count}
          </span>
        ) : null}
      </h2>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-navy/55 transition-colors hover:text-navy"
        >
          {action}
          <ChevronRight className="size-3.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

// Status never rides on color alone: every pill pairs its tone with an icon and a label.
export function TonePill({
  tone,
  children,
  icon,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  icon?: LucideIcon | false;
  className?: string;
}) {
  const Icon = icon === false ? null : (icon ?? toneIcons[tone]);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold",
        toneStyles[tone],
        className,
      )}
    >
      {Icon ? <Icon className="size-3" aria-hidden /> : null}
      {children}
    </span>
  );
}

export function StatTile({
  label,
  value,
  detail,
  tone = "neutral",
  href,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  tone?: Tone;
  href: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className="rep-press group rounded-3xl border border-navy/[0.07] bg-card p-4 shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)] hover:shadow-[0_1px_2px_rgba(11,31,58,0.05),0_22px_40px_-20px_rgba(11,31,58,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-navy/55">{label}</span>
        <span className="flex size-7 items-center justify-center rounded-full bg-navy/[0.06] text-navy/70 transition-colors group-hover:bg-navy group-hover:text-ivory">
          <Icon className="size-3.5" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-[1.7rem] font-semibold leading-none tracking-tight text-navy">
        {value}
      </p>
      <p
        className={cn(
          "mt-2 flex items-center gap-1 text-xs font-medium",
          tone === "warn" && "text-[#774a09]",
          tone === "critical" && "text-[#962a22]",
          tone === "good" && "text-[#1f5137]",
          (tone === "neutral" || tone === "info") && "text-navy/55",
        )}
      >
        {tone === "warn" || tone === "critical" ? (
          <TriangleAlert className="size-3 shrink-0" aria-hidden />
        ) : null}
        <span className="truncate">{detail}</span>
      </p>
    </Link>
  );
}

// A ratio against a limit. The unfilled track is a lighter step of the fill,
// and the fill slides in from the left when the meter first appears.
export function Meter({
  pct,
  marker,
  inverted = false,
  label,
  className,
}: {
  pct: number;
  marker?: number;
  inverted?: boolean;
  label: string;
  className?: string;
}) {
  const width = Math.max(0, Math.min(100, pct));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      className={cn("relative h-2", className)}
    >
      <div
        className={cn(
          "h-full overflow-hidden rounded-full",
          inverted ? "bg-ivory/15" : "bg-navy/10",
        )}
      >
        <div
          className={cn("rep-fill h-full rounded-full", inverted ? "bg-ivory" : "bg-navy")}
          style={{ width: `${width}%` }}
        />
      </div>
      {typeof marker === "number" ? (
        <span
          aria-hidden
          className={cn(
            "rep-fade absolute -top-1 h-4 w-0.5 rounded-full",
            inverted ? "bg-ivory/60" : "bg-navy/45",
          )}
          style={{ left: `${Math.max(0, Math.min(100, marker))}%`, animationDelay: "0.9s" }}
        />
      ) : null}
    </div>
  );
}

// The same ratio as a ring, for the one figure a screen leads with. `marker`
// puts a tick on the ring where the pace line sits.
export function ProgressRing({
  pct,
  marker,
  size = 96,
  label,
  children,
}: {
  pct: number;
  marker?: number;
  size?: number;
  label: string;
  children?: React.ReactNode;
}) {
  const stroke = 8;
  const radius = (size - stroke) / 2 - 5;
  const length = 2 * Math.PI * radius;
  const filled = Math.max(0, Math.min(100, pct)) / 100;
  const angle = ((Math.max(0, Math.min(100, marker ?? 0)) / 100) * 360 * Math.PI) / 180;
  const center = size / 2;
  const at = (distance: number) => ({
    x: center + Math.cos(angle) * distance,
    y: center + Math.sin(angle) * distance,
  });
  // The pace mark is a notch cut through the ring plus a tick just outside it,
  // so it reads whether the fill has passed it or not.
  const notch = [at(radius - stroke / 2 - 1), at(radius + stroke / 2 + 1)];
  const tick = [at(radius + stroke / 2 + 1.5), at(radius + stroke / 2 + 5)];

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(filled * 100)}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.16}
          strokeWidth={stroke}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - filled)}
          className="rep-ring"
          style={{ "--ring-length": length } as React.CSSProperties}
        />
        {typeof marker === "number" ? (
          <g className="rep-fade" style={{ animationDelay: "1s" }}>
            <line
              x1={notch[0].x}
              y1={notch[0].y}
              x2={notch[1].x}
              y2={notch[1].y}
              stroke="var(--navy)"
              strokeWidth={2.5}
            />
            <line
              x1={tick[0].x}
              y1={tick[0].y}
              x2={tick[1].x}
              y2={tick[1].y}
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </g>
        ) : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function DoorThumb({
  slug,
  name,
  className,
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block aspect-[3/4] w-10 shrink-0 self-start overflow-hidden rounded-lg bg-stone ring-1 ring-navy/10",
        className,
      )}
    >
      <Image
        src={`/images/catalog/${slug}-door.jpg`}
        alt={`${name} door`}
        fill
        sizes="96px"
        className="object-cover"
      />
    </span>
  );
}

export function Avatar({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-semibold tracking-wide text-ivory",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="font-heading text-lg text-navy">{title}</p>
      <p className="mt-1 text-sm text-navy/55">{detail}</p>
    </div>
  );
}

export const fieldClass =
  "rep-field w-full rounded-2xl border border-navy/15 bg-white px-3.5 py-2.5 text-navy outline-none transition-shadow placeholder:text-navy/35 focus-visible:border-navy/40 focus-visible:ring-4 focus-visible:ring-navy/10";

export const chipClass =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export function chipState(active: boolean) {
  return active
    ? "border-navy bg-navy text-ivory"
    : "border-navy/15 bg-white/70 text-navy/70 hover:border-navy/35 hover:text-navy";
}
