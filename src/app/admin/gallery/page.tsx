import { requireAdmin } from "@/lib/admin";
import { deleteGalleryItem, saveGalleryItem } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AdminGalleryPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order")
    .limit(80);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl">Gallery</h1>
      <form action={saveGalleryItem} className="mt-6 grid gap-3 rounded-2xl bg-stone p-4 md:grid-cols-4">
        <input name="title" placeholder="Title" required className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="image" placeholder="/images/gallery/..." required className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2" />
        <select name="roomType" className="rounded-lg bg-white px-3 py-2 text-sm">
          <option value="kitchen">Kitchen</option>
          <option value="cabinet">Cabinet</option>
          <option value="vanity">Vanity</option>
        </select>
        <input name="caption" placeholder="Caption" className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2" />
        <input name="sortOrder" type="number" defaultValue={0} className="rounded-lg bg-white px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked /> Published
        </label>
        <button className="btn-solid px-4 py-2 text-sm">Add item</button>
      </form>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {(data || []).map((item) => (
          <div key={item.id} className="overflow-hidden rounded-2xl bg-stone">
            <div
              className="h-40 bg-cover bg-center"
              style={{ backgroundImage: `url(${item.image})` }}
            />
            <form action={saveGalleryItem} className="grid gap-2 p-3">
              <input type="hidden" name="id" value={item.id} />
              <input
                name="title"
                defaultValue={item.title}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="image"
                defaultValue={item.image}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <select
                name="roomType"
                defaultValue={item.room_type}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              >
                <option value="kitchen">Kitchen</option>
                <option value="cabinet">Cabinet</option>
                <option value="vanity">Vanity</option>
              </select>
              <input
                name="caption"
                defaultValue={item.caption || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="sortOrder"
                type="number"
                defaultValue={item.sort_order}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked={item.published} />{" "}
                Published
              </label>
              <button className="justify-self-start text-sm underline">Save</button>
            </form>
            <form action={deleteGalleryItem} className="px-3 pb-3">
              <input type="hidden" name="id" value={item.id} />
              <button className="text-sm text-navy/40">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </section>
  );
}
