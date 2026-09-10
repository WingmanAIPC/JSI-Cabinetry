import { readdirSync } from "node:fs";
import { join } from "node:path";
import { catalog } from "../src/data/catalog";
import { galleryRoomType } from "../src/data/gallery-groups";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase env");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const rows = catalog.map((style, index) => ({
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
  published: true,
  featured: Boolean(style.featured),
  sort_order: index,
}));

const { error } = await supabase.from("styles").upsert(rows, { onConflict: "slug" });
if (error) {
  console.error(error);
  process.exit(1);
}
console.log(`Upserted ${rows.length} styles`);

const galleryDir = join(import.meta.dirname, "../public/images/gallery");
const gallery = readdirSync(galleryDir)
  .filter((name) => /\.(jpg|jpeg|png|webp)$/i.test(name))
  .sort()
  .flatMap((name, index) => {
    const number = index + 1;
    const room = galleryRoomType(number);
    if (room === "hidden") return [];
    return [
      {
        title: `Cabinspiration ${String(number).padStart(3, "0")}`,
        image: `/images/gallery/${name}`,
        room_type: room,
        published: true,
        sort_order: index,
      },
    ];
  });

const { error: galleryError } = await supabase.from("gallery_items").upsert(gallery, {
  onConflict: "image",
});
if (galleryError) {
  console.warn("Gallery upsert skipped:", galleryError.message);
} else {
  console.log(`Upserted ${gallery.length} gallery items`);
}
