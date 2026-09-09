import { catalog, type CatalogStyle } from "@/data/catalog";
import { createClient } from "@/lib/supabase/server";

export type DbStyle = {
  id: string;
  slug: string;
  name: string;
  series: string;
  collection?: string;
  room: string;
  door_style: string;
  finish: string;
  overlay: string;
  drawer_front: string | null;
  construction: string[] | Record<string, unknown>;
  description: string;
  hero_image: string | null;
  door_image: string | null;
  featured: boolean;
  published?: boolean;
};

export type GalleryItem = {
  id: string;
  title: string;
  image: string;
  room_type: string;
  style_id: string | null;
  caption: string | null;
  published?: boolean;
  sort_order?: number;
};

export type Dealer = {
  id: string;
  name: string;
  city: string;
  state: string;
  region: string | null;
  zip_prefixes: string[] | null;
  email: string | null;
  phone: string | null;
  active: boolean;
};

export function catalogAsRows(): DbStyle[] {
  return catalog.map((style, index) => ({
    id: style.slug,
    slug: style.slug,
    name: style.name,
    series: style.series,
    collection: style.collection,
    room: style.room,
    door_style: style.doorStyle,
    finish: style.finish,
    overlay: style.overlay,
    drawer_front: style.drawerFront,
    construction: style.construction,
    description: style.description,
    hero_image: `/images/catalog/${style.slug}-hero.jpg`,
    door_image: `/images/catalog/${style.slug}-door.jpg`,
    featured: Boolean(style.featured),
    published: true,
    sort_order: index,
  })) as DbStyle[];
}

export function constructionList(style: Pick<DbStyle, "construction">) {
  if (Array.isArray(style.construction)) {
    return style.construction.filter((item): item is string => typeof item === "string");
  }
  return [];
}

export function doorSrc(style: CatalogStyle | DbStyle) {
  if ("door_image" in style && style.door_image) return style.door_image;
  const slug = "slug" in style ? style.slug : "";
  return `/images/catalog/${slug}-door.jpg`;
}

export function heroSrc(style: CatalogStyle | DbStyle) {
  if ("hero_image" in style && style.hero_image) return style.hero_image;
  const slug = "slug" in style ? style.slug : "";
  return `/images/catalog/${slug}-hero.jpg`;
}

export async function getPublishedStyles() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("styles")
      .select("*")
      .eq("published", true)
      .order("sort_order");
    if (!error && data && data.length > 0) {
      return (data as DbStyle[]).map((row) => ({
        ...row,
        collection:
          row.collection ||
          catalog.find((item) => item.slug === row.slug)?.collection,
      }));
    }
  } catch {
    // Fall through to local catalog.
  }
  return catalogAsRows();
}

export async function getStyleBySlug(slug: string) {
  const styles = await getPublishedStyles();
  return styles.find((style) => style.slug === slug) ?? null;
}

export async function getGalleryItems() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("published", true)
      .order("sort_order");
    if (!error && data && data.length > 0) return data as GalleryItem[];
  } catch {
    // ignore
  }
  return catalogAsRows().map((style, index) => ({
    id: style.slug,
    title: style.name,
    image: style.hero_image || "",
    room_type: style.room === "bath" ? "vanity" : "kitchen",
    style_id: style.id,
    caption: style.finish,
    sort_order: index,
  }));
}

export async function getDealers() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("dealers")
      .select("*")
      .eq("active", true)
      .order("state");
    if (!error && data) return data as Dealer[];
  } catch {
    // ignore
  }
  return [] as Dealer[];
}

export function matchDealer<T extends { zip_prefixes: string[] | null }>(
  dealers: T[],
  zip: string,
): T | null {
  const compact = zip.replace(/\D/g, "");
  return (
    dealers.find((dealer) =>
      (dealer.zip_prefixes ?? []).some((prefix) => compact.startsWith(prefix)),
    ) ?? null
  );
}
