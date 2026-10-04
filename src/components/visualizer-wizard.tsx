"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, ImageUp } from "lucide-react";
import { sampleKitchens, type SampleKitchen } from "@/data/sample-kitchens";
import type { DbStyle } from "@/lib/catalog";
import {
  familyFinishes,
  kitchenFamilies,
} from "@/lib/collection-families";
import { BeforeAfter } from "@/components/before-after";
import { DoorThumb } from "@/components/door-thumb";
import { LeadForm } from "@/components/lead-form";
import { LoopingVideo } from "@/components/looping-video";
import { VisualizerLoading } from "@/components/visualizer-loading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Output = {
  styleId: string;
  styleName: string;
  url: string;
  preview?: boolean;
};

type Phase = "landing" | "photo" | "doors" | "compare";

const STEPS = [
  { id: "photo" as const, label: "Photo" },
  { id: "doors" as const, label: "Doors" },
  { id: "compare" as const, label: "Your kitchen" },
];

export function VisualizerWizard({
  styles,
  initialStyle,
  live,
  autoStart = false,
}: {
  styles: DbStyle[];
  initialStyle?: string;
  live: boolean;
  autoStart?: boolean;
}) {
  const router = useRouter();
  const kitchens = useMemo(
    () => styles.filter((style) => style.room === "kitchen"),
    [styles],
  );
  const families = useMemo(() => kitchenFamilies(kitchens), [kitchens]);
  const [phase, setPhase] = useState<Phase>(autoStart ? "photo" : "landing");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sampleId, setSampleId] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(
    initialStyle ? [initialStyle] : [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [session, setSession] = useState<{
    shareId: string;
    sourceUrl: string;
    outputs: Output[];
  } | null>(null);
  const [active, setActive] = useState(0);

  const picked = kitchens.filter((style) => selected.includes(style.slug));
  const preselected = kitchens.find((style) => style.slug === initialStyle);
  const sample = sampleKitchens.find((item) => item.id === sampleId);

  function onFile(next: File | null, fromSample: string | null = null) {
    setFile(next);
    setSampleId(fromSample);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(next ? URL.createObjectURL(next) : null);
  }

  async function loadSampleKitchen(kitchen: SampleKitchen = sampleKitchens[0]) {
    setLoadingSample(kitchen.id);
    try {
      const res = await fetch(kitchen.src);
      if (!res.ok) throw new Error("Sample unavailable");
      const blob = await res.blob();
      onFile(
        new File([blob], `sample-${kitchen.id}.jpg`, {
          type: blob.type || "image/jpeg",
        }),
        kitchen.id,
      );
    } catch {
      // Leave whatever photo was there; the visitor can pick another sample.
    } finally {
      setLoadingSample(null);
    }
  }

  function startPath() {
    const params = new URLSearchParams();
    params.set("go", "1");
    if (initialStyle) params.set("style", initialStyle);
    return `/visualizer?${params.toString()}`;
  }

  function begin() {
    const next = startPath();
    window.history.replaceState(null, "", next);
    router.replace(next, { scroll: false });
    setPhase("photo");
  }

  async function beginWithSample() {
    await loadSampleKitchen();
    begin();
  }

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((id) => id !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
  }

  function go(next: Phase) {
    if (next === "landing") setPhase("landing");
    if (next === "photo") setPhase("photo");
    if (next === "doors" && file) setPhase("doors");
    if (next === "compare" && session) setPhase("compare");
  }

  async function generate() {
    if (!file || selected.length < 1) return;
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("photo", file);
      body.append("styles", JSON.stringify(selected));
      const res = await fetch("/api/visualizer/generate", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setSession(data);
      setActive(0);
      setPhase("compare");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copyShare() {
    if (!session) return;
    const url = `${window.location.origin}/visualizer/${session.shareId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const output = session?.outputs[active];

  if (phase === "landing") {
    return (
      <section className="relative min-h-[100svh] overflow-hidden bg-navy">
        <LoopingVideo
          src="/videos/visualizer-walkthrough.mp4"
          poster="/images/home/visualizer.jpg"
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-navy/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/55 via-navy/25 to-navy/70" />
        <div className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-28 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.32em] text-ivory/70">
            Kitchen visualizer
          </p>
          <h1 className="mt-5 max-w-full font-heading text-[clamp(1.85rem,5.6vw,4.5rem)] font-semibold tracking-tight text-ivory [text-shadow:0_8px_40px_rgba(11,31,58,0.45)] sm:whitespace-nowrap">
            Picture your dream kitchen
          </h1>
          <p className="mt-6 max-w-xl text-base font-medium text-ivory/85 md:text-lg">
            Photograph your kitchen, and try our cabinets for free
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={begin}
              className="btn-light px-7 py-3 shadow-[0_10px_28px_rgba(11,31,58,0.28)]"
            >
              Get started
            </button>
            <button
              type="button"
              onClick={beginWithSample}
              className="inline-flex items-center justify-center rounded-full border border-ivory/70 bg-transparent px-7 py-3 text-sm font-semibold tracking-wide text-ivory transition-[transform,background-color,color] duration-1000 ease-in-out hover:-translate-y-0.5 hover:bg-ivory hover:text-navy"
            >
              Watch it on a sample kitchen
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-ivory">
      <div className="border-b border-navy/8 px-6 py-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/50">
          Kitchen visualizer
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold md:text-4xl">
          {phase === "photo"
            ? "Start with your kitchen."
            : phase === "doors"
              ? "Choose the doors."
              : "Your new kitchen."}
        </h1>
        {preselected && phase !== "compare" ? (
          <p className="mt-2 text-sm font-medium text-navy/55">
            {preselected.name} is already on your list.
          </p>
        ) : null}
        <ol className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2">
          {STEPS.map((item, index) => {
            const current = phase === item.id;
            const done =
              (item.id === "photo" && Boolean(file) && phase !== "photo") ||
              (item.id === "doors" && phase === "compare") ||
              (item.id === "compare" && Boolean(session));
            const clickable =
              item.id === "photo" ||
              (item.id === "doors" && Boolean(file)) ||
              (item.id === "compare" && Boolean(session));
            return (
              <li key={item.id} className="flex items-center gap-2">
                {index > 0 ? <span className="h-px w-8 bg-navy/15" /> : null}
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => go(item.id)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300",
                    current
                      ? "bg-navy text-ivory"
                      : done
                        ? "bg-stone text-navy"
                        : "text-navy/35",
                  )}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {phase === "photo" ? (
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-12">
          <label className="group relative flex min-h-[56vh] cursor-pointer flex-col overflow-hidden rounded-[2rem] border border-dashed border-navy/20 bg-white transition-colors hover:border-navy/40">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt={sample ? `Sample kitchen: ${sample.name}` : "Your kitchen"}
                className="h-full min-h-[56vh] w-full object-cover"
              />
            ) : (
              <span className="flex min-h-[56vh] flex-col items-center justify-center px-8 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-ivory text-navy/50">
                  <ImageUp className="size-7" strokeWidth={1.5} />
                </span>
                <span className="mt-5 font-heading text-3xl text-navy">
                  Drop in a kitchen photo
                </span>
                <span className="mt-2 max-w-sm text-sm text-navy/50">
                  Wide shot of the run works best. JPG, PNG, or WebP · 10MB max
                </span>
              </span>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex flex-col justify-center rounded-[2rem] bg-white px-7 py-10">
            <p className="font-heading text-3xl">Take a picture of your Kitchen</p>
            <ul className="mt-6 space-y-4 text-sm font-medium text-navy/70">
              <li className="border-b border-navy/8 pb-4">
                Stand back so the island or the full run is in frame.
              </li>
              <li className="border-b border-navy/8 pb-4">
                Daylight is better than a flash.
              </li>
              <li>Then pick one to three doors from a family.</li>
            </ul>
            <div className="mt-8">
              <Button
                size="lg"
                className="h-11 w-full px-6"
                disabled={!file}
                onClick={() => setPhase("doors")}
              >
                Choose cabinet styles
              </Button>
            </div>
            {file ? (
              <p className="mt-3 text-xs font-medium text-navy/45">
                {sample
                  ? `Using the ${sample.name} sample. Swap it anytime.`
                  : "Photo ready. Used only for this design."}
              </p>
            ) : null}
            <div className="mt-7 border-t border-navy/8 pt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/50">
                No photo handy? Try a sample kitchen
              </p>
              <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-3">
                {sampleKitchens.map((kitchen) => {
                  const on = kitchen.id === sampleId;
                  return (
                    <li key={kitchen.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        disabled={loadingSample !== null}
                        onClick={() => loadSampleKitchen(kitchen)}
                        className="group block w-full text-left focus-visible:outline-none"
                      >
                        <span
                          className={cn(
                            "relative block aspect-[4/3] overflow-hidden rounded-xl bg-stone ring-offset-2 ring-offset-white transition-[box-shadow,transform,opacity] duration-300 group-focus-visible:ring-2 group-focus-visible:ring-navy",
                            on
                              ? "ring-2 ring-navy"
                              : "ring-1 ring-navy/10 group-hover:-translate-y-0.5 group-hover:ring-navy/30",
                            loadingSample === kitchen.id && "animate-pulse",
                            loadingSample !== null && loadingSample !== kitchen.id && "opacity-50",
                          )}
                        >
                          <Image
                            src={kitchen.src}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 120px, 30vw"
                            className="object-cover"
                          />
                          {on ? (
                            <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-navy text-ivory">
                              <Check className="size-3" strokeWidth={2.5} />
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={cn(
                            "mt-1.5 block text-[11px] font-semibold leading-tight",
                            on ? "text-navy" : "text-navy/60",
                          )}
                        >
                          {kitchen.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {phase === "doors" ? (
        <div className="relative mx-auto max-w-6xl px-4 py-8 pb-32">
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-heading text-3xl">Pick 1 to 3 doors.</p>
              <p className="mt-1 text-sm font-medium text-navy/60">
                Grouped by collection so every finish is a different door.
              </p>
            </div>
            {preview ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt=""
                  className="size-16 rounded-xl object-cover"
                />
                <div className="text-sm font-medium text-navy/65">
                  {picked.length
                    ? picked.map((style) => style.name).join(" · ")
                    : "Nothing selected yet"}
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-10">
            {families.map((family) => (
              <section key={family.name}>
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div>
                    <h2 className="font-heading text-2xl">{family.name}</h2>
                    <p className="text-sm text-navy/55">
                      {family.series} · {family.doorStyle}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {familyFinishes(family).map((style) => {
                    const on = selected.includes(style.slug);
                    const locked = !on && selected.length >= 3;
                    return (
                      <button
                        key={style.slug}
                        type="button"
                        disabled={locked}
                        onClick={() => toggle(style.slug)}
                        className={cn(
                          "rounded-2xl border bg-white p-3 text-left transition-[transform,box-shadow,border-color] duration-300",
                          on
                            ? "border-navy shadow-[0_10px_24px_rgba(11,31,58,0.1)]"
                            : "border-navy/10 hover:-translate-y-0.5 hover:border-navy/25",
                          locked && "opacity-40",
                        )}
                      >
                        <div className="relative">
                          <DoorThumb
                            src={style.door_image || ""}
                            slug={style.slug}
                            className="aspect-[4/5] rounded-xl"
                          />
                          {on ? (
                            <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-navy text-ivory">
                              <Check className="size-4" strokeWidth={2.2} />
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 font-heading text-lg">{style.name}</p>
                        <p className="text-xs font-medium text-navy/55">
                          {style.series === "Accent" ? "Accent · " : ""}
                          {style.finish}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-ivory/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
            {error ? (
              <p className="mx-auto mb-2 max-w-6xl text-sm text-destructive">{error}</p>
            ) : null}
            <div className="mx-auto flex max-w-6xl gap-2">
              <Button
                variant="outline"
                className="h-11 px-6"
                onClick={() => setPhase("photo")}
                disabled={busy}
              >
                Back
              </Button>
              <Button
                className="h-11 flex-1 px-6"
                disabled={selected.length === 0 || busy}
                onClick={generate}
              >
                  {busy
                  ? "Working on it…"
                  : selected.length
                    ? `See ${selected.length} style${selected.length === 1 ? "" : "s"} on my kitchen`
                    : "See it on my kitchen"}
              </Button>
            </div>
          </div>

          {busy ? <VisualizerLoading doorCount={picked.length} /> : null}
        </div>
      ) : null}

      {phase === "compare" && session && output ? (
        <div className="pb-16">
          <BeforeAfter
            key={output.url}
            before={session.sourceUrl || preview || ""}
            after={output.url}
            afterLabel={`${output.styleName}${output.preview ? " · preview" : ""}`}
          />
          <div className="mt-6 flex flex-wrap justify-center gap-2 px-4">
            {session.outputs.map((item, index) => (
              <button
                key={item.styleId}
                onClick={() => setActive(index)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-1000 ease-in-out hover:-translate-y-0.5 ${
                  index === active
                    ? "bg-navy text-ivory hover:bg-[#152a47] hover:text-ivory"
                    : "border border-navy/25 hover:border-navy hover:bg-navy hover:text-ivory"
                }`}
              >
                {item.styleName}
              </button>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 px-4">
            <button type="button" className="btn-outline gap-2" onClick={copyShare}>
              {copied ? (
                <>
                  <Check className="size-3.5" /> Link copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" /> Copy share link
                </>
              )}
            </button>
            <Link href="/find-a-dealer" className="btn-outline">
              Find a dealer
            </Link>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setSession(null);
                setPhase("doors");
              }}
            >
              Try other doors
            </button>
          </div>
          <div className="mx-auto mt-12 max-w-lg px-6">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/45">
              Next step
            </p>
            <h2 className="mb-2 text-center font-heading text-3xl font-semibold">
              Send this kitchen to a dealer
            </h2>
            <p className="mb-6 text-center text-sm font-medium text-navy/65">
              ZIP routes you to the right showroom. We’ll include this design
              with the note.
            </p>
            <LeadForm type="homeowner" sessionId={session.shareId} />
          </div>
          {!live ? (
            <p className="mx-auto mt-8 max-w-md px-6 text-center text-xs text-navy/40">
              Live generation uses catalog previews until an OpenRouter or
              Higgsfield key is added on the server.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
