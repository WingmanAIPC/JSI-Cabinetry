import Link from "next/link";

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
      <svg
        width="28"
        height="22"
        viewBox="0 0 56 44"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M28 2 L34 16 H22 Z" fill={navy} />
        <path d="M18 8 L26 22 H10 Z" fill={navy} opacity="0.75" />
        <path d="M38 8 L46 22 H30 Z" fill={navy} opacity="0.75" />
        <path d="M8 16 L18 32 H0 Z" fill={mist} />
        <path d="M48 16 L56 32 H40 Z" fill={mist} />
        <path d="M28 14 L36 30 H20 Z" fill={navy} />
      </svg>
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
