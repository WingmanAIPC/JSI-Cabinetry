import Link from "next/link";
import { cn } from "@/lib/utils";

type Cta = { href: string; label: string };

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
        "relative overflow-hidden bg-stone md:col-span-3",
        minHeight,
        className,
      )}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out hover:scale-[1.04]"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div
        className={cn(
          "absolute inset-0",
          light
            ? "bg-gradient-to-t from-ivory/80 via-ivory/25 to-ivory/10"
            : "bg-gradient-to-t from-navy/85 via-navy/35 to-navy/10",
        )}
      />
      <div className="relative flex h-full min-h-inherit flex-col items-center justify-end px-6 pb-10 pt-16 text-center sm:pb-12">
        {eyebrow ? (
          <p
            className={cn(
              "mb-2 text-[11px] font-medium uppercase tracking-[0.28em]",
              light ? "text-navy/70" : "text-ivory/70",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "font-heading text-3xl tracking-tight sm:text-4xl md:text-[2.7rem]",
            light ? "text-navy" : "text-ivory",
          )}
        >
          {title}
        </h2>
        <p
          className={cn(
            "mt-3 max-w-md text-[15px] leading-relaxed",
            light ? "text-navy/75" : "text-ivory/80",
          )}
        >
          {subtitle}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {primary ? (
            <Link
              href={primary.href}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-colors",
                light
                  ? "bg-navy text-ivory hover:bg-navy/90"
                  : "bg-ivory text-navy hover:bg-ivory/90",
              )}
            >
              {primary.label}
            </Link>
          ) : null}
          {secondary ? (
            <Link
              href={secondary.href}
              className={cn(
                "rounded-full border px-5 py-2 text-sm font-medium transition-colors",
                light
                  ? "border-navy/30 text-navy hover:border-navy"
                  : "border-ivory/40 text-ivory hover:border-ivory",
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
