import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";

export const metadata: Metadata = { title: "Become a dealer" };

export default function BecomeDealerPage() {
  return (
    <section className="mx-auto grid max-w-5xl gap-12 px-6 py-16 lg:grid-cols-2">
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Partnership
        </p>
        <h1 className="mt-3 font-heading text-4xl md:text-5xl">
          Always looking for great dealers.
        </h1>
        <p className="mt-5 text-navy/70">
          Independent kitchen and bath firms who want all-wood cabinetry,
          5–7 day shipping, and a brand their clients can actually afford.
        </p>
      </div>
      <LeadForm type="dealer_inquiry" extraFields />
    </section>
  );
}
