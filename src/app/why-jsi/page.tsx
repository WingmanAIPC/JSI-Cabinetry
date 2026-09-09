import type { Metadata } from "next";
import { CanvasGrid, CanvasTile } from "@/components/canvas-tile";
import { VisualizerCta } from "@/components/visualizer-cta";
import { WhyJsiProof } from "@/components/why-jsi-proof";

export const metadata: Metadata = { title: "Why JSI" };

export default function WhyJsiPage() {
  return (
    <div>
      <CanvasGrid>
        <CanvasTile
          className="md:col-span-6"
          minHeight="min-h-[70vh]"
          image="/images/home/hero.jpg"
          eyebrow="Why JSI"
          title="Think you can’t afford great looking cabinets?"
          subtitle="All-wood construction, current finishes, and a dealer who will spec the room — for up to half of high-end custom."
          primary={{ href: "/find-a-dealer", label: "Find a dealer" }}
          secondary={{ href: "/visualizer", label: "See your kitchen" }}
        />
        <CanvasTile
          image="/images/home/amesbury.jpg"
          title="Up to 50% less"
          subtitle="The difference isn’t particleboard. It’s how we make, warehouse, and ship stock cabinetry."
          primary={{ href: "/collections", label: "See the doors" }}
        />
        <CanvasTile
          theme="dark"
          image="/images/home/visualizer.jpg"
          title="Ships in 5–7 days"
          subtitle="From order to dealer dock, without a custom mill’s calendar."
          primary={{ href: "/contact", label: "Ask about lead times" }}
        />
        <CanvasTile
          className="md:col-span-4"
          image="/images/home/yarmouth.jpg"
          title="All wood. No shortcuts."
          subtitle="Solid wood frames, plywood boxes, dovetail drawers, and soft-close hardware — Designer and Premier."
          primary={{ href: "/collections", label: "Designer & Premier" }}
        />
        <CanvasTile
          className="md:col-span-2"
          theme="dark"
          image="/images/home/vanity.jpg"
          title="A dealer network"
          subtitle="Independent kitchen and bath partners, with warehouses in Fall River, Atlanta, Bolingbrook, and Denver."
          primary={{ href: "/find-a-dealer", label: "Find yours" }}
        />
      </CanvasGrid>
      <WhyJsiProof />
      <VisualizerCta />
    </div>
  );
}
