import Link from "next/link";

const ICON_SRC = "/images/JSIkit/JSI Logo Icon.png";
const ICON_ON_DARK = "/images/jsi-icon.png";

export function Logo({
  className = "",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const navy = inverted ? "#F4EFE6" : "#0B1F3A";
  const mist = inverted ? "#C9D0D8" : "#7A8796";

  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={inverted ? ICON_ON_DARK : ICON_SRC}
        alt=""
        width={32}
        height={24}
        className={`h-[1.6rem] w-auto shrink-0 ${inverted ? "brightness-0 invert" : ""}`}
      />
      <span className="flex flex-col leading-none">
        <span
          className="text-[15px] font-semibold tracking-[0.18em]"
          style={{ color: navy }}
        >
          JSI
        </span>
        <span
          className="text-[9px] font-medium tracking-[0.32em] uppercase"
          style={{ color: mist }}
        >
          Cabinetry
        </span>
      </span>
    </Link>
  );
}
