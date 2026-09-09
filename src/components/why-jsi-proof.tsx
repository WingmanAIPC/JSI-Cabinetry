import { Layers3, Package, SwatchBook, TreePine } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    n: "01",
    title: "All-wood construction",
    copy: "Solid wood frames and plywood boxes — not particleboard dressed up as millwork.",
    icon: TreePine,
  },
  {
    n: "02",
    title: "Hardware that lasts",
    copy: "Dovetail drawers and soft-close glides and hinges, specified kitchen to kitchen.",
    icon: Layers3,
  },
  {
    n: "03",
    title: "Three programs",
    copy: "Designer, Premier, and Accent — so the island can be a statement without a custom mill.",
    icon: SwatchBook,
  },
  {
    n: "04",
    title: "Ready when the job is",
    copy: "RTA or assembled. Kitchen-at-a-time minimums. On a dealer dock in 5–7 days.",
    icon: Package,
  },
];

export function WhyJsiProof() {
  return (
    <section className="relative overflow-hidden border-t border-navy/10 bg-ivory">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-navy/20 to-transparent"
      />
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/45">
            The difference
          </p>
          <span className="mx-auto mt-4 block h-px w-10 bg-navy/25" />
          <h2 className="mt-6 font-heading text-4xl font-semibold tracking-tight text-navy md:text-[2.75rem] md:leading-[1.15]">
            Spend the savings on the range, the stone, the lighting.
          </h2>
          <p className="mt-5 text-lg font-medium leading-relaxed text-navy/72">
            Cabinets are the largest visible decision in a kitchen — they don’t
            have to be the most expensive one. JSI is sold through independent
            kitchen and bath dealers across the country.
          </p>
        </div>

        <div className="mt-16 overflow-hidden rounded-[28px] border border-navy/[0.08] bg-card shadow-[0_24px_60px_rgba(11,31,58,0.06)]">
          <div className="grid sm:grid-cols-2">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className={cn(
                    "group relative p-8 md:p-10",
                    index < features.length - 1 &&
                      "border-b border-navy/[0.08] sm:border-b-0",
                    index < 2 && "sm:border-b sm:border-navy/[0.08]",
                    index % 2 === 0 && "sm:border-r sm:border-navy/[0.08]",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-navy/20 bg-ivory text-navy transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-navy group-hover:bg-navy group-hover:text-ivory">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </div>
                    <span className="font-heading text-sm tabular-nums tracking-[0.18em] text-navy/25">
                      {feature.n}
                    </span>
                  </div>
                  <h3 className="mt-6 font-heading text-[1.35rem] font-semibold tracking-tight text-navy">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 max-w-[32ch] text-[15px] font-medium leading-relaxed text-navy/68">
                    {feature.copy}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
