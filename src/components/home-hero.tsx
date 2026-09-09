import Link from "next/link";
import { LoopingVideo } from "@/components/looping-video";

export function HomeHero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-navy">
      <LoopingVideo
        src="/videos/hero-cinematic.mp4"
        poster="/images/home/hero.jpg"
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-navy/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/50 via-navy/25 to-navy/60" />
      <div className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-28 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.32em] text-ivory/70">
          JSI Cabinetry
        </p>
        <h1 className="mt-5 max-w-5xl font-heading text-5xl font-semibold tracking-tight text-ivory [text-shadow:0_8px_40px_rgba(11,31,58,0.45)] sm:text-6xl md:text-7xl md:leading-[1.04]">
          Better kitchens start here.
        </h1>
        <p className="mt-6 whitespace-nowrap text-[clamp(12px,2.45vw,20px)] font-medium text-ivory/85">
          All-wood construction. High-end impression. Ships in 5–7 days.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/visualizer"
            className="inline-flex items-center justify-center rounded-full bg-ivory px-7 py-3 text-sm font-semibold tracking-wide text-navy shadow-[0_10px_28px_rgba(11,31,58,0.28)] transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_16px_36px_rgba(11,31,58,0.34)]"
          >
            See your kitchen
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center justify-center rounded-full border border-ivory/70 bg-transparent px-7 py-3 text-sm font-semibold tracking-wide text-ivory transition-[transform,background-color,border-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-ivory hover:bg-ivory hover:text-navy"
          >
            Browse collections
          </Link>
        </div>
      </div>
    </section>
  );
}
