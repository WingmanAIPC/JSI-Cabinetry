import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, WandSparkles } from "lucide-react";
import { DoorFinder, Estimator, StockBoard } from "@/components/rep/toolkit";
import { Card, PageHeader, SectionHeading } from "@/components/rep/ui";
import { getToolkit } from "@/lib/rep/data";

export const metadata: Metadata = { title: "Toolkit" };

export default async function ToolkitPage() {
  const toolkit = await getToolkit();

  return (
    <>
      <PageHeader
        eyebrow="Field tools"
        title="Toolkit"
        description="Answers for the questions dealers ask on the showroom floor — without a call back to the office."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-5 lg:space-y-6">
          <Card id="estimator" className="scroll-mt-24">
            <SectionHeading title="Quick estimate" />
            <Estimator priceIndex={toolkit.priceIndex} />
          </Card>

          <Link
            href="/visualizer"
            className="group relative isolate block overflow-hidden rounded-3xl bg-navy p-6 text-ivory shadow-[0_24px_50px_-26px_rgba(11,31,58,0.7)]"
          >
            <Image
              src="/images/home/visualizer.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 420px, 100vw"
              className="-z-20 object-cover opacity-50 transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/80 to-navy/40" />
            <span className="flex size-10 items-center justify-center rounded-full bg-ivory/15 backdrop-blur">
              <WandSparkles className="size-5" aria-hidden />
            </span>
            <p className="mt-10 font-heading text-2xl leading-tight tracking-tight">
              Render their kitchen in a JSI door
            </p>
            <p className="mt-1.5 max-w-xs text-sm text-ivory/70">
              Photograph the room, pick up to three styles, and show the homeowner the result
              before you leave.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
              Open the visualizer
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </div>

        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          <Card>
            <SectionHeading title="Stock and lead times" />
            <p className="px-5 pt-1 text-xs text-navy/50">By warehouse, to the dealer&apos;s dock.</p>
            <StockBoard stock={toolkit.stock} />
          </Card>
          <Card>
            <SectionHeading title="Door finder" count={toolkit.styles.length} />
            <p className="px-5 pt-1 text-xs text-navy/50">
              Tap a door to send a sample to one of your dealers.
            </p>
            <DoorFinder styles={toolkit.styles} accounts={toolkit.accounts} />
          </Card>
        </div>
      </div>
    </>
  );
}
