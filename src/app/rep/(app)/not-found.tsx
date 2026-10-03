import Link from "next/link";

export default function RepNotFound() {
  return (
    <div className="mx-auto max-w-sm py-24 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/45">Not found</p>
      <h1 className="mt-2 font-heading text-3xl tracking-tight text-navy">Nothing here</h1>
      <p className="mt-2 text-sm leading-relaxed text-navy/60">
        That record doesn&apos;t exist, or it sits outside your territory.
      </p>
      <Link
        href="/rep"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-navy px-5 text-sm font-semibold text-ivory"
      >
        Back to Today
      </Link>
    </div>
  );
}
