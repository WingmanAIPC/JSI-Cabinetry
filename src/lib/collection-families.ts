import type { DbStyle } from "@/lib/catalog";

export const FAMILY_ORDER = [
  "Dover",
  "Essex",
  "Trenton",
  "Yarmouth",
  "Amesbury",
  "Upton",
] as const;

const FAMILY_HERO: Record<string, string> = {
  Dover: "/images/home/hero.jpg",
  Essex: "/images/home/essex.jpg",
  Trenton: "/images/home/trenton.jpg",
  Yarmouth: "/images/home/yarmouth.jpg",
  Amesbury: "/images/home/amesbury.jpg",
  Upton: "/images/catalog/upton-brown-hero.jpg",
};

const FAMILY_BLURB: Record<string, string> = {
  Dover: "The classic shaker with a slab drawer — the line most kitchens start with.",
  Essex: "Dover’s sister. Same shaker door, with a matching five-piece drawer.",
  Trenton: "A softer modified shaker in ivory. Recessed or slab drawer.",
  Yarmouth: "Traditional raised-panel, without costume colonial.",
  Amesbury: "Premier shaker. Fast to spec, fast to ship.",
  Upton: "Rustic brown stained shaker. Wood that still reads current.",
};

export const ACCENT_TINTS: Record<string, string> = {};

export type CollectionFamily = {
  name: string;
  series: string;
  doorStyle: string;
  blurb: string;
  hero: string;
  featuredSlug: string;
  kitchens: DbStyle[];
  accents: DbStyle[];
};

export function accentTint(slug: string) {
  return ACCENT_TINTS[slug] ?? null;
}

export function isAccent(style: Pick<DbStyle, "series">) {
  return style.series === "Accent";
}

export function kitchenFamilies(styles: DbStyle[]): CollectionFamily[] {
  const kitchens = styles.filter((style) => style.room === "kitchen");
  const grouped = new Map<string, DbStyle[]>();

  for (const style of kitchens) {
    const key = style.collection || "Other";
    const list = grouped.get(key) ?? [];
    list.push(style);
    grouped.set(key, list);
  }

  return FAMILY_ORDER.flatMap((name) => {
    const items = grouped.get(name);
    if (!items?.length) return [];
    const mains = items.filter((style) => !isAccent(style));
    const accents = items.filter((style) => isAccent(style));
    const featured =
      mains.find((style) => style.featured) ?? mains[0] ?? items[0];
    return [
      {
        name,
        series: featured.series,
        doorStyle: featured.door_style,
        blurb: FAMILY_BLURB[name] ?? featured.description,
        hero: FAMILY_HERO[name] || featured.hero_image || featured.door_image || "",
        featuredSlug: featured.slug,
        kitchens: mains,
        accents,
      },
    ];
  });
}

export function vanityStyles(styles: DbStyle[]) {
  return styles.filter((style) => style.room === "bath");
}

export function relatedFinishes(styles: DbStyle[], current: DbStyle) {
  return styles.filter(
    (style) =>
      style.slug !== current.slug &&
      style.collection === current.collection &&
      style.room === current.room,
  );
}

export function familyFinishes(family: CollectionFamily) {
  return [...family.kitchens, ...family.accents];
}
