import { CanvasGrid, CanvasTile } from "@/components/canvas-tile";

export default function HomePage() {
  return (
    <div className="bg-ivory">
      <CanvasGrid>
        <CanvasTile
          className="md:col-span-6"
          minHeight="min-h-[78vh] md:min-h-[86vh]"
          image="/images/home/hero.jpg"
          eyebrow="JSI Cabinetry"
          title="Better kitchens start here."
          subtitle="All-wood construction. High-end impression. Up to half the cost of custom — in 5–7 days."
          primary={{ href: "/visualizer", label: "See your kitchen" }}
          secondary={{ href: "/collections", label: "Browse collections" }}
        />
        <CanvasTile
          image="/images/home/amesbury.jpg"
          eyebrow="Featured"
          title="Amesbury Ivory"
          subtitle="Warm ivory shaker. Creamy undertones, made for oak, stone, and quieter hardware."
          primary={{ href: "/collections/amesbury-ivory", label: "View style" }}
          secondary={{ href: "/collections", label: "All collections" }}
        />
        <CanvasTile
          theme="dark"
          image="/images/home/visualizer.jpg"
          eyebrow="New"
          title="Picture it in your kitchen."
          subtitle="Upload a photo, pick a JSI door, and generate two or three renovations."
          primary={{ href: "/visualizer", label: "Open visualizer" }}
          secondary={{ href: "/inspiration", label: "Get inspired" }}
        />
        <CanvasTile
          className="md:col-span-4"
          image="/images/catalog/dover-castle-hero.jpg"
          title="Dover Castle"
          subtitle="Dark gray shaker. Graphic, architectural, and surprisingly livable."
          primary={{ href: "/collections/dover-castle", label: "View style" }}
          secondary={{ href: "/collections", label: "Designer series" }}
        />
        <CanvasTile
          className="md:col-span-2"
          image="/images/catalog/essex-norwich-door.jpg"
          title="Essex Norwich"
          subtitle="Light gray shaker with a five-piece drawer."
          primary={{ href: "/collections/essex-norwich", label: "View style" }}
          secondary={{ href: "/inspiration", label: "See it installed" }}
        />
        <CanvasTile
          className="md:col-span-6"
          minHeight="min-h-[56vh]"
          image="/images/home/yarmouth.jpg"
          title="Cabinspiration"
          subtitle="Real rooms. Real millwork. A quieter way to shop a door style."
          primary={{ href: "/inspiration", label: "Browse the gallery" }}
          secondary={{ href: "/why-jsi", label: "Why JSI" }}
        />
        <CanvasTile
          image="/images/home/trenton.jpg"
          eyebrow="5–7 day ship"
          title="The savings go into the rest of the kitchen."
          subtitle="Counters, appliances, lighting — because cabinets don’t have to be the most expensive line item."
          primary={{ href: "/why-jsi", label: "The difference" }}
          secondary={{ href: "/contact", label: "Talk to us" }}
        />
        <CanvasTile
          theme="dark"
          image="/images/home/vanity.jpg"
          title="Dealers, nationwide."
          subtitle="Independent kitchen and bath partners who will actually spec the room."
          primary={{ href: "/find-a-dealer", label: "Find a dealer" }}
          secondary={{ href: "/become-a-dealer", label: "Join the network" }}
        />
      </CanvasGrid>
    </div>
  );
}
