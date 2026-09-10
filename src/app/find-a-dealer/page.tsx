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
        <h1 className="font-heading text-4xl md:text-5xl">Find a JSI dealer</h1>
        <p className="mt-4 text-navy/70">Enter your ZIP code</p>
      </div>
      <div className="mt-10">
        <DealerFinder dealers={dealers} />
      </div>
    </section>
    <VisualizerCta />
    </>
  );
}
