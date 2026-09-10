import type { Metadata } from "next";
import Link from "next/link";
import { VisualizerCta } from "@/components/visualizer-cta";
import { getGalleryItems, getPublishedStyles } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Cabinspiration" };

export default async function InspirationPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; room?: string; style?: string }>;
}) {
  const { view: viewParam, room, style } = await searchParams;
  const view =
    viewParam === "cabinets" || room === "cabinets" ? "cabinets" : "kitchens";
  const [items, styles] = await Promise.all([
    getGalleryItems(),
    getPublishedStyles(),
  ]);
  const selectedStyle = styles.find((item) => item.slug === style);

  const filtered = items.filter((item) => {
    if (view === "cabinets" && item.room_type !== "cabinet") return false;
    if (view === "kitchens" && item.room_type === "cabinet") return false;
    if (selectedStyle && item.style_id && item.style_id !== selectedStyle.id) {
      return false;
    }
    if (selectedStyle && !item.style_id) {
      return item.title
        .toLowerCase()
        .includes(selectedStyle.collection?.toLowerCase() || "");
    }
    return true;
  });

  const visible =
    selectedStyle && filtered.length === 0
      ? [
          {
            id: selectedStyle.slug,
            title: selectedStyle.name,
            image: selectedStyle.hero_image || "",
            room_type: selectedStyle.room === "bath" ? "vanity" : "kitchen",
            style_id: selectedStyle.id,
            caption: selectedStyle.finish,
          },
        ]
      : filtered;

  function hrefFor(nextView: "kitchens" | "cabinets") {
    const params = new URLSearchParams();
    if (nextView === "cabinets") params.set("view", "cabinets");
    if (style) params.set("style", style);
    const query = params.toString();
    return query ? `/inspiration?${query}` : "/inspiration";
  }

  return (
    <div className="bg-ivory">
      <section className="px-6 pb-6 pt-12 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Cabinspiration
        </p>
        <h1 className="mt-3 font-heading text-4xl md:text-5xl">
          See what could be yours
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-navy/70">
          Browse our collection of cabinetry and kitchen millwork
        </p>
        <Link
          href={style ? `/visualizer?style=${style}` : "/visualizer"}
          className="btn-solid mt-6"
        >
          See a door in your kitchen
        </Link>
        <div className="mt-8 flex justify-center">
          <div className="inline-flex rounded-full border border-navy/15 bg-white p-1">
            {(
              [
                { id: "kitchens" as const, label: "Kitchens" },
                { id: "cabinets" as const, label: "Cabinets" },
              ]
            ).map((tab) => (
              <Link
                key={tab.id}
                href={hrefFor(tab.id)}
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-semibold transition-[background-color,color] duration-300",
                  view === tab.id
                    ? "bg-navy text-ivory"
                    : "text-navy/65 hover:text-navy",
                )}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
        {view === "kitchens" ? (
          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2 text-xs">
            {styles
              .filter((item) => item.featured)
              .map((item) => (
                <Link
                  key={item.slug}
                  href={`/inspiration?style=${item.slug}`}
                  className={`rounded-full px-3 py-1 ${
                    style === item.slug
                      ? "bg-navy text-ivory"
                      : "bg-stone text-navy/70"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
          </div>
        ) : null}
      </section>
      <div className="grid gap-[10px] p-[10px] sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <Link
            key={item.id}
            href={
              selectedStyle
                ? `/collections/${selectedStyle.slug}`
                : "/collections"
            }
            className="group relative min-h-[48vh] overflow-hidden"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.04]"
              style={{ backgroundImage: `url(${item.image})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
            <div className="relative flex h-full min-h-[48vh] items-end p-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-ivory/70">
                  {item.room_type === "cabinet" ? "Cabinet" : "Kitchen"}
                </p>
                <p className="font-heading text-2xl text-ivory">{item.title}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <VisualizerCta style={style} />
    </div>
  );
}
