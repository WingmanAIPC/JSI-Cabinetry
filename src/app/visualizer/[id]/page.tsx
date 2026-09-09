import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/lead-form";
import { SharedDesign } from "@/components/shared-design";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata: Metadata = { title: "Saved design" };

type Output = {
  styleId?: string;
  styleName: string;
  url: string;
  preview?: boolean;
};

export default async function SharedVisualizerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createServiceClient();
  const { data } = await supabase.rpc("get_visualizer_session", { p_share: id });

  if (!data) notFound();
  const session = data as {
    source_url: string | null;
    outputs: Output[];
  };

  return (
    <div className="bg-ivory pb-16">
      <div className="px-6 pt-12 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/45">
          Saved design
        </p>
        <h1 className="mt-2 font-heading text-4xl font-semibold">Your JSI kitchen</h1>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/visualizer" className="btn-solid">
            Create another
          </Link>
          <Link href="/find-a-dealer" className="btn-outline">
            Find a dealer
          </Link>
        </div>
      </div>
      <SharedDesign sourceUrl={session.source_url} outputs={session.outputs || []} />
      <div className="mx-auto max-w-lg px-6 pt-10">
        <h2 className="mb-2 text-center font-heading text-3xl font-semibold">
          Send this kitchen to a dealer
        </h2>
        <p className="mb-6 text-center text-sm font-medium text-navy/65">
          ZIP routes you to the right showroom.
        </p>
        <LeadForm type="homeowner" sessionId={id} />
      </div>
    </div>
  );
}
