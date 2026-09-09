import { requireAdmin } from "@/lib/admin";
import { deleteDealer, saveDealer } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDealersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("dealers").select("*").order("state");

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl">Dealers</h1>
      <form action={saveDealer} className="mt-6 grid gap-3 rounded-2xl bg-stone p-4 md:grid-cols-4">
        <input name="name" placeholder="Name" required className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="city" placeholder="City" required className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="state" placeholder="ST" required className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="region" placeholder="Region" className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="email" placeholder="Email" className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input name="phone" placeholder="Phone" className="rounded-lg bg-white px-3 py-2 text-sm" />
        <input
          name="zipPrefixes"
          placeholder="ZIP prefixes, comma separated"
          className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked /> Active
        </label>
        <button className="rounded-full bg-navy px-4 py-2 text-sm text-ivory">Add dealer</button>
      </form>
      <ul className="mt-8 space-y-4">
        {(data || []).map((dealer) => (
          <li key={dealer.id} className="rounded-2xl bg-stone p-4">
            <form action={saveDealer} className="grid gap-3 md:grid-cols-4">
              <input type="hidden" name="id" value={dealer.id} />
              <input
                name="name"
                defaultValue={dealer.name}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="city"
                defaultValue={dealer.city}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="state"
                defaultValue={dealer.state}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="region"
                defaultValue={dealer.region || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="email"
                defaultValue={dealer.email || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="phone"
                defaultValue={dealer.phone || ""}
                className="rounded-lg bg-white px-3 py-2 text-sm"
              />
              <input
                name="zipPrefixes"
                defaultValue={(dealer.zip_prefixes || []).join(", ")}
                className="rounded-lg bg-white px-3 py-2 text-sm md:col-span-2"
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="active" defaultChecked={dealer.active} /> Active
              </label>
              <button className="text-sm underline">Save</button>
            </form>
            <form action={deleteDealer} className="mt-2">
              <input type="hidden" name="id" value={dealer.id} />
              <button className="text-sm text-navy/40">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
