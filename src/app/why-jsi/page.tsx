import type { Metadata } from "next";
import { CanvasGrid, CanvasTile } from "@/components/canvas-tile";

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
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <p className="font-heading text-3xl text-navy md:text-4xl">
          Spend the savings on the range, the stone, the lighting.
        </p>
        <p className="mt-6 text-lg leading-relaxed text-navy/70">
          Cabinets are the largest visible decision in a kitchen — they don’t
          have to be the most expensive one. JSI is sold through independent
          kitchen and bath dealers across the country.
        </p>
        <ul className="mt-10 grid gap-4 text-left text-navy/80 sm:grid-cols-2">
          {[
            "Solid wood frames and plywood boxes",
            "Dovetail drawers, soft-close hardware",
            "Designer, Premier, and Accent programs",
            "RTA or assembled, kitchen-at-a-time minimums",
          ].map((item) => (
            <li key={item} className="rounded-2xl bg-stone px-5 py-4">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
