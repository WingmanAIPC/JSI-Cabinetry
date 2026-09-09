import { requireAdmin } from "@/lib/admin";
import { saveStyle } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AdminCatalogPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: styles } = await supabase
    .from("styles")
    .select("*")
    .order("sort_order");

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl">Catalog</h1>
      <p className="mt-2 text-sm text-navy/60">
        {(styles || []).length} styles · replace image paths as needed
      </p>
      <div className="mt-6 grid gap-4">
        {(styles || []).map((style) => (
          <form
            key={style.id}
            action={saveStyle}
            className="grid gap-3 rounded-2xl bg-stone p-4 md:grid-cols-[8rem_1fr]"
          >
            <input type="hidden" name="id" value={style.id} />
            <div
              className="h-28 bg-cover bg-center"
              style={{ backgroundImage: `url(${style.door_image})` }}
            />
            <div className="grid gap-2 md:grid-cols-2">
              <input
                name="name"
                defaultValue={style.name}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="finish"
                defaultValue={style.finish}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="overlay"
                defaultValue={style.overlay}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="heroImage"
                defaultValue={style.hero_image || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="doorImage"
                defaultValue={style.door_image || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2"
              />
              <textarea
                name="description"
                defaultValue={style.description}
                rows={2}
                className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2"
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="featured" defaultChecked={style.featured} />{" "}
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked={style.published} />{" "}
                Published
              </label>
              <button className="justify-self-start text-sm underline">Save</button>
            </div>
          </form>
        ))}
      </div>
    </section>
  );
}
