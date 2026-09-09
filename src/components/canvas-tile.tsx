import Link from "next/link";
import { cn } from "@/lib/utils";

type Cta = { href: string; label: string };

const ctaMotion =
  "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold tracking-wide transition-[transform,background-color,border-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0";

export function CanvasTile({
  image,
  title,
  subtitle,
  eyebrow,
  primary,
  secondary,
  theme = "light",
  className,
  minHeight = "min-h-[62vh] md:min-h-[58vh]",
}: {
  image: string;
  title: string;
  subtitle: string;
  eyebrow?: string;
  primary?: Cta;
  secondary?: Cta;
  theme?: "light" | "dark";
  className?: string;
  minHeight?: string;
}) {
  const light = theme === "light";

  return (
    <article
      className={cn(
        "group/tile relative overflow-hidden bg-stone md:col-span-3",
        minHeight,
        className,
      )}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.04]"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div
        className={cn(
          "absolute inset-0",
          light
            ? "bg-gradient-to-t from-ivory via-ivory/70 to-ivory/25"
            : "bg-gradient-to-t from-navy via-navy/70 to-navy/25",
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-[62%]",
          light
            ? "bg-gradient-to-t from-ivory/95 via-ivory/40 to-transparent"
            : "bg-gradient-to-t from-navy/95 via-navy/45 to-transparent",
        )}
      />
      <div className="relative flex h-full min-h-inherit flex-col items-center justify-end px-6 pb-10 pt-16 text-center sm:pb-12">
        {eyebrow ? (
          <p
            className={cn(
              "mb-2 text-[11px] font-semibold uppercase tracking-[0.28em]",
              light
                ? "text-navy [text-shadow:0_1px_10px_rgba(244,239,230,0.9)]"
                : "text-ivory [text-shadow:0_1px_10px_rgba(11,31,58,0.55)]",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "font-heading text-3xl font-semibold tracking-tight sm:text-4xl md:text-[2.7rem]",
            light
              ? "text-navy [text-shadow:0_2px_18px_rgba(244,239,230,0.95)]"
              : "text-ivory [text-shadow:0_2px_18px_rgba(11,31,58,0.65)]",
          )}
        >
          {title}
        </h2>
        <p
          className={cn(
            "mt-3 max-w-md text-[16px] font-medium leading-relaxed",
            light
              ? "text-navy [text-shadow:0_1px_12px_rgba(244,239,230,0.95)]"
              : "text-ivory [text-shadow:0_1px_12px_rgba(11,31,58,0.6)]",
          )}
        >
          {subtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {primary ? (
            <Link
              href={primary.href}
              className={cn(
                ctaMotion,
                light
                  ? "bg-navy text-ivory shadow-[0_8px_20px_rgba(11,31,58,0.18)] hover:bg-brass hover:text-navy hover:shadow-[0_14px_28px_rgba(11,31,58,0.22)]"
                  : "bg-ivory text-navy shadow-[0_8px_20px_rgba(11,31,58,0.22)] hover:bg-brass hover:text-navy hover:shadow-[0_14px_28px_rgba(11,31,58,0.22)]",
              )}
            >
              {primary.label}
            </Link>
          ) : null}
          {secondary ? (
            <Link
              href={secondary.href}
              className={cn(
                ctaMotion,
                "border bg-transparent",
                light
                  ? "border-navy/55 text-navy hover:border-navy hover:bg-navy hover:text-ivory hover:shadow-[0_12px_24px_rgba(11,31,58,0.2)]"
                  : "border-ivory/70 text-ivory hover:border-ivory hover:bg-ivory hover:text-navy hover:shadow-[0_12px_24px_rgba(11,31,58,0.25)]",
              )}
            >
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function CanvasGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-[10px] bg-ivory p-[10px] md:grid-cols-6">
      {children}
    </div>
  );
}
