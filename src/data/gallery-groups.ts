const HIDDEN_NUMBERS = new Set([1, 2]);

const CABINET_RANGES: [number, number][] = [
  [7, 24],
  [29, 38],
  [41, 54],
  [58, 67],
  [71, 118],
];

export type GalleryView = "kitchens" | "cabinets";

export function galleryNumber(item: { title?: string | null; image?: string | null }) {
  const fromTitle = item.title?.match(/cabinspiration\s+(\d+)/i);
  if (fromTitle) return Number(fromTitle[1]);
  const fromImage = item.image?.match(/gallery-(\d+)/i);
  if (fromImage) return Number(fromImage[1]) + 1;
  return null;
}

export function isCabinetNumber(n: number) {
  return CABINET_RANGES.some(([start, end]) => n >= start && n <= end);
}

export function galleryRoomType(n: number): "kitchen" | "cabinet" | "hidden" {
  if (HIDDEN_NUMBERS.has(n)) return "hidden";
  if (isCabinetNumber(n)) return "cabinet";
  return "kitchen";
}

export function applyGalleryGrouping<T extends { title?: string | null; image?: string | null; room_type: string }>(
  items: T[],
): T[] {
  return items.flatMap((item) => {
    const n = galleryNumber(item);
    if (n == null) return [item];
    const room = galleryRoomType(n);
    if (room === "hidden") return [];
    return [{ ...item, room_type: room }];
  });
}
