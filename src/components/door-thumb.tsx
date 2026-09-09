import { cn } from "@/lib/utils";
import { accentTint } from "@/lib/collection-families";

export function DoorThumb({
  src,
  slug,
  className,
}: {
  src: string;
  slug: string;
  className?: string;
}) {
  const tint = accentTint(slug);

  return (
    <div className={cn("relative overflow-hidden bg-[#efece4]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full object-contain"
      />
      {tint ? (
        <div
          className="absolute inset-0 mix-blend-multiply opacity-80"
          style={{ backgroundColor: tint }}
        />
      ) : null}
    </div>
  );
}
