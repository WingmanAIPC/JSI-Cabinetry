import Link from "next/link";

export function VisualizerCta({
  style,
  tone = "navy",
}: {
  style?: string;
  tone?: "navy" | "ivory";
}) {
  const href = style ? `/visualizer?style=${style}` : "/visualizer";
  const dark = tone === "navy";

  return (
    <section
      className={
        dark
          ? "border-t border-navy bg-navy text-ivory"
          : "border-t border-navy/10 bg-ivory text-navy"
      }
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 py-14 text-center md:flex-row md:text-left">
        <div>
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${
              dark ? "text-ivory/50" : "text-navy/45"
            }`}
          >
            Kitchen visualizer
          </p>
          <h2 className="mt-3 font-heading text-3xl font-semibold md:text-4xl">
            See a JSI door on your walls.
          </h2>
          <p className={`mt-2 max-w-md text-base font-medium ${dark ? "text-ivory/70" : "text-navy/70"}`}>
            Photograph your kitchen, try up to three doors, then send the
            favorite to a dealer. No account required.
          </p>
        </div>
        <Link
          href={href}
          className={
            dark
              ? "btn-light"
              : "btn-solid"
          }
        >
          See your kitchen
        </Link>
      </div>
    </section>
  );
}
