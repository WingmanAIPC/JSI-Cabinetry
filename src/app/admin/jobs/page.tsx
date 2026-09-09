import { requireAdmin } from "@/lib/admin";
import { deleteVisualizerJob } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AdminJobsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("visualizer_sessions")
    .select("share_id, status, created_at, selected_style_ids, outputs, source_url")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl">Visualizer jobs</h1>
      <ul className="mt-6 space-y-3 text-sm">
        {(data || []).map((job) => {
          const outputs = (job.outputs || []) as {
            url?: string;
            preview?: boolean;
            failed?: boolean;
            error?: string;
            styleName?: string;
          }[];
          const failed = job.status === "failed" || outputs.some((item) => item.failed);
          return (
            <li key={job.share_id} className="rounded-xl bg-stone px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <a className="font-medium underline" href={`/visualizer/${job.share_id}`}>
                    {job.share_id}
                  </a>
                  <p className="text-navy/60">
                    {job.status}
                    {failed ? " · has failures" : ""} ·{" "}
                    {new Date(job.created_at).toLocaleString()} ·{" "}
                    {(job.selected_style_ids || []).join(", ")}
                  </p>
                  {outputs
                    .filter((item) => item.error)
                    .map((item) => (
                      <p key={item.error} className="text-destructive">
                        {item.styleName}: {item.error}
                      </p>
                    ))}
                </div>
                <form action={deleteVisualizerJob}>
                  <input type="hidden" name="shareId" value={job.share_id} />
                  <button className="text-navy/40">Delete</button>
                </form>
              </div>
            </li>
          );
        })}
        {(data || []).length === 0 ? (
          <li className="text-navy/60">No visualizer jobs yet.</li>
        ) : null}
      </ul>
    </section>
  );
}
