import Link from "next/link";
import { DoorThumb } from "@/components/door-thumb";
import { VisualizerCta } from "@/components/visualizer-cta";
import {
  familyFinishes,
  kitchenFamilies,
  vanityStyles,
} from "@/lib/collection-families";
import type { DbStyle } from "@/lib/catalog";

export function CollectionBrowse({ styles }: { styles: DbStyle[] }) {
  const families = kitchenFamilies(styles);
  const vanities = vanityStyles(styles);

  return (
    <div className="bg-ivory">
      <section className="px-6 pb-10 pt-14 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/50">
          Cabinet collections
        </p>
        <h1 className="mt-3 font-heading text-4xl text-navy md:text-5xl">
          Six families. Unique doors.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-navy/70">
          Each collection is one kitchen look with a range of finishes. Pick the
          door — not the same photo eight times.
        </p>
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
          {families.map((family) => (
            <a
              key={family.name}
              href={`#${family.name.toLowerCase()}`}
              className="rounded-full border border-navy/15 px-4 py-1.5 text-sm font-medium text-navy/80 transition-colors hover:border-navy hover:text-navy"
            >
              {family.name}
            </a>
          ))}
          {vanities.length ? (
            <a
              href="#vanities"
              className="rounded-full border border-navy/15 px-4 py-1.5 text-sm font-medium text-navy/80 transition-colors hover:border-navy hover:text-navy"
            >
              Vanities
            </a>
          ) : null}
        </div>
        <Link href="/visualizer" className="btn-solid mt-8">
          See a door in your kitchen
        </Link>
      </section>

      {families.map((family) => {
        const finishes = familyFinishes(family);
        return (
          <section
            key={family.name}
            id={family.name.toLowerCase()}
            className="scroll-mt-24 px-[10px] pb-[10px]"
          >
            <div className="relative min-h-[68vh] overflow-hidden bg-navy md:min-h-[74vh]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${family.hero})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-navy/15" />
              <div className="relative flex min-h-[68vh] flex-col justify-end px-6 py-10 md:min-h-[74vh] md:px-12 md:py-14">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-ivory/60">
                  {family.series} · {family.doorStyle}
                </p>
                <h2 className="mt-3 font-heading text-5xl text-ivory md:text-6xl">
                  {family.name}
                </h2>
                <p className="mt-3 max-w-lg text-base font-medium text-ivory/80">
                  {family.blurb}
                </p>
                <div className="mt-7 flex flex-wrap gap-2">
                  <Link
                    href={`/collections/${family.featuredSlug}`}
                    className="inline-flex items-center justify-center rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-navy transition-[transform,background-color] duration-500 hover:-translate-y-0.5 hover:bg-white"
                  >
                    View collection
                  </Link>
                  <Link
                    href={`/visualizer?style=${family.featuredSlug}&go=1`}
                    className="inline-flex items-center justify-center rounded-full border border-ivory/70 px-5 py-2.5 text-sm font-semibold text-ivory transition-[transform,background-color,color] duration-500 hover:-translate-y-0.5 hover:bg-ivory hover:text-navy"
                  >
                    Visualize {family.name}
                  </Link>
                </div>
              </div>
            </div>
            <div className="bg-white px-4 py-8 sm:px-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-navy/45">
                {finishes.length} doors
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {finishes.map((style) => (
                  <Link
                    key={style.slug}
                    href={`/collections/${style.slug}`}
                    className="group rounded-2xl border border-navy/8 bg-ivory p-3 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-0.5 hover:border-navy/20 hover:shadow-[0_12px_28px_rgba(11,31,58,0.08)]"
                  >
                    <DoorThumb
                      src={style.door_image || ""}
                      slug={style.slug}
                      className="aspect-[4/5] rounded-xl"
                    />
                    <p className="mt-3 font-heading text-lg text-navy">
                      {style.name.replace(`${family.name} `, "")}
                    </p>
                    <p className="text-xs font-medium text-navy/55">
                      {style.series === "Accent" ? "Accent · " : ""}
                      {style.finish}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {vanities.length ? (
        <section id="vanities" className="scroll-mt-24 px-[10px] pb-[10px]">
          <div className="px-4 pb-4 pt-8 sm:px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-navy/45">
              Bath
            </p>
            <h2 className="mt-2 font-heading text-4xl text-navy">Vanities</h2>
            <p className="mt-2 max-w-lg text-navy/65">
              The same families, scaled for baths. Each vanity has its own room.
            </p>
          </div>
          <div className="grid gap-[10px] sm:grid-cols-2">
            {vanities.map((style) => (
              <Link
                key={style.slug}
                href={`/collections/${style.slug}`}
                className="group relative min-h-[46vh] overflow-hidden bg-stone"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.04]"
                  style={{
                    backgroundImage: `url(${style.hero_image || style.door_image})`,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
                <div className="relative flex h-full min-h-[46vh] flex-col justify-end p-6">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-ivory/60">
                    {style.collection} · vanity
                  </p>
                  <h3 className="mt-2 font-heading text-3xl text-ivory">
                    {style.name}
                  </h3>
                  <p className="mt-1 text-sm text-ivory/75">{style.finish}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <VisualizerCta />
    </div>
  );
}
