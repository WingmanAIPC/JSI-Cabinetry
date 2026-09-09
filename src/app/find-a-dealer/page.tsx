import type { Metadata } from "next";
import { DealerFinder } from "@/components/dealer-finder";
import { VisualizerCta } from "@/components/visualizer-cta";
import { getDealers } from "@/lib/catalog";

export const metadata: Metadata = { title: "Find a dealer" };

export default async function FindDealerPage() {
  const dealers = await getDealers();

  return (
    <>
    <section className="px-6 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Independent network
        </p>
        <h1 className="mt-3 font-heading text-4xl md:text-5xl">Find a JSI dealer</h1>
        <p className="mt-4 text-navy/70">
          JSI is sold through kitchen and bath dealers — not direct to
          homeowners. Enter your ZIP and we’ll route you. Not sure on a door
          yet? Visualize first, then bring the design in.
        </p>
      </div>
      <div className="mt-10">
        <DealerFinder dealers={dealers} />
      </div>
    </section>
    <VisualizerCta />
    </>
  );
}
