import type { Metadata } from "next";
import Link from "next/link";
import { VisualizerCta } from "@/components/visualizer-cta";
import { getPublishedStyles } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const styles = await getPublishedStyles();
  const groups = ["Designer", "Premier", "Accent"] as const;

  return (
    <div className="bg-ivory">
      <section className="px-6 pb-8 pt-12 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Cabinet collections
        </p>
        <h1 className="mt-3 font-heading text-4xl text-navy md:text-5xl">
          Door styles, not SKU grids.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-navy/70">
          Designer and Premier kitchens and baths, plus an accent program for
          islands and statement pieces. Pricing lives with your dealer.
        </p>
        <Link href="/visualizer" className="btn-solid mt-8">
          See a door in your kitchen
        </Link>
      </section>
      {groups.map((group) => {
        const items = styles.filter((style) => style.series === group);
        if (!items.length) return null;
        return (
          <section key={group} className="px-[10px] pb-[10px]">
            <h2 className="px-4 pb-3 pt-6 text-xs uppercase tracking-[0.24em] text-navy/50">
              {group}
            </h2>
            <div className="grid gap-[10px] sm:grid-cols-2 lg:grid-cols-3">
              {items.map((style) => (
                <Link
                  key={style.slug}
                  href={`/collections/${style.slug}`}
                  className="group relative min-h-[52vh] overflow-hidden bg-stone"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.04]"
                    style={{
                      backgroundImage: `url(${style.hero_image || style.door_image})`,
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ivory/85 via-ivory/20 to-transparent" />
                  <div className="relative flex h-full min-h-[52vh] flex-col items-center justify-end px-5 pb-8 text-center">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-navy/50">
                      {style.collection || style.series} · {style.room}
                    </p>
                    <h3 className="mt-2 font-heading text-3xl text-navy">
                      {style.name}
                    </h3>
                    <p className="mt-2 text-sm text-navy/70">{style.finish}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <VisualizerCta />
    </div>
  );
}
