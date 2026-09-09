import { requireAdmin } from "@/lib/admin";
import { assignLeadDealer, deleteLead } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLeadsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: leads }, { data: dealers }] = await Promise.all([
    supabase
      .from("leads")
      .select("*, dealers(name), visualizer_sessions(share_id, source_url, outputs)")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("dealers").select("id, name").order("name"),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl">Leads</h1>
      <p className="mt-2 text-sm text-navy/60">
        Homeowner, dealer, and contact inquiries. Unmatched ZIPs stay unassigned.
      </p>
      <div className="mt-6 space-y-4">
        {(leads || []).map((lead) => {
          const session = lead.visualizer_sessions as
            | {
                share_id: string;
                source_url: string | null;
                outputs: { url?: string; styleName?: string }[] | null;
              }
            | null;
          const preview = session?.outputs?.[0]?.url || session?.source_url;
          return (
            <article key={lead.id} className="rounded-2xl bg-stone p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-navy/40">
                    {lead.type} · {new Date(lead.created_at).toLocaleString()}
                  </p>
                  <p className="mt-1 font-medium">
                    {lead.first_name} {lead.last_name}
                  </p>
                  <p className="text-sm text-navy/70">
                    {lead.email}
                    {lead.phone ? ` · ${lead.phone}` : ""}
                    {lead.zip ? ` · ${lead.zip}` : ""}
                  </p>
                  {lead.message ? (
                    <p className="mt-2 max-w-xl text-sm text-navy/80">{lead.message}</p>
                  ) : null}
                </div>
                {preview ? (
                  <div
                    className="h-20 w-28 shrink-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${preview})` }}
                  />
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <form action={assignLeadDealer} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={lead.id} />
                  <select
                    name="dealerId"
                    defaultValue={lead.dealer_id || ""}
                    className="rounded-full border border-navy/15 bg-white px-3 py-1.5 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {(dealers || []).map((dealer) => (
                      <option key={dealer.id} value={dealer.id}>
                        {dealer.name}
                      </option>
                    ))}
                  </select>
                  <button className="text-sm underline">Save</button>
                </form>
                {session?.share_id ? (
                  <a className="text-sm underline" href={`/visualizer/${session.share_id}`}>
                    Open design
                  </a>
                ) : null}
                <form action={deleteLead}>
                  <input type="hidden" name="id" value={lead.id} />
                  <button className="text-sm text-navy/40">Delete</button>
                </form>
              </div>
            </article>
          );
        })}
        {(leads || []).length === 0 ? (
          <p className="text-navy/60">No leads yet.</p>
        ) : null}
      </div>
    </section>
  );
}
