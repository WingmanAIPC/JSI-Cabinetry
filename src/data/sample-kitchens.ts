// Kitchens a visitor can try the visualizer on when they have no photo of
// their own to hand. Each is a JSI marketing photograph, resized so it loads
// and uploads quickly on a phone.
export type SampleKitchen = { id: string; name: string; src: string };

export const sampleKitchens: SampleKitchen[] = [
  { id: "island", name: "Bright island", src: "/images/visualizer/sample-island.jpg" },
  { id: "compact", name: "Compact L-shape", src: "/images/visualizer/sample-compact.jpg" },
  { id: "rustic", name: "Rustic wood", src: "/images/visualizer/sample-rustic.jpg" },
  { id: "sage", name: "Soft sage", src: "/images/visualizer/sample-sage.jpg" },
  { id: "open-plan", name: "Open plan", src: "/images/visualizer/sample-open-plan.jpg" },
];
