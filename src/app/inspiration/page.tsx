import type { Metadata } from "next";
import Link from "next/link";
import { VisualizerCta } from "@/components/visualizer-cta";
import { getGalleryItems, getPublishedStyles } from "@/lib/catalog";

export const metadata: Metadata = { title: "Cabinspiration" };

export default async function InspirationPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; style?: string }>;
}) {
  const { room, style } = await searchParams;
  const [items, styles] = await Promise.all([
    getGalleryItems(),
    getPublishedStyles(),
  ]);
  const selectedStyle = styles.find((item) => item.slug === style);

  const filtered = items.filter((item) => {
    if (room === "vanities" && item.room_type !== "vanity") return false;
    if (room === "kitchens" && item.room_type !== "kitchen") return false;
    if (selectedStyle && item.style_id && item.style_id !== selectedStyle.id) {
      return false;
    }
    if (selectedStyle && !item.style_id) {
      return item.title.toLowerCase().includes(selectedStyle.collection?.toLowerCase() || "");
    }
    return true;
  });

  const visible = selectedStyle && filtered.length === 0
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

  return (
    <div className="bg-ivory">
      <section className="px-6 pb-6 pt-12 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Cabinspiration
        </p>
        <h1 className="mt-3 font-heading text-4xl md:text-5xl">Rooms, not renders.</h1>
        <p className="mx-auto mt-4 max-w-xl text-navy/70">
          Real millwork in real kitchens. When you find a door, drop it onto
          your own photo.
        </p>
        <Link
          href={style ? `/visualizer?style=${style}` : "/visualizer"}
          className="btn-solid mt-6"
        >
          See a door in your kitchen
        </Link>
        <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
          {[
            { href: "/inspiration", label: "All" },
            { href: "/inspiration?room=kitchens", label: "Kitchens" },
            { href: "/inspiration?room=vanities", label: "Vanities" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-navy/15 px-4 py-1.5 hover:border-navy"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2 text-xs">
          {styles
            .filter((item) => item.featured)
            .map((item) => (
              <Link
                key={item.slug}
                href={`/inspiration?style=${item.slug}`}
                className={`rounded-full px-3 py-1 ${
                  style === item.slug ? "bg-navy text-ivory" : "bg-stone text-navy/70"
                }`}
              >
                {item.name}
              </Link>
            ))}
        </div>
      </section>
      <div className="grid gap-[10px] p-[10px] sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <Link
            key={item.id}
            href={selectedStyle ? `/collections/${selectedStyle.slug}` : "/collections"}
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
                  {item.room_type === "vanity" ? "Vanity" : "Kitchen"}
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
