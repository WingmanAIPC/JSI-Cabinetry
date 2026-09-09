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
        <h1 className="font-heading text-4xl">Your JSI kitchen</h1>
        <Link href="/visualizer" className="mt-3 inline-block text-sm text-navy/60">
          Create another
        </Link>
      </div>
      <SharedDesign sourceUrl={session.source_url} outputs={session.outputs || []} />
      <div className="mx-auto max-w-lg px-6 pt-8">
        <LeadForm type="homeowner" sessionId={id} />
      </div>
    </div>
  );
}
