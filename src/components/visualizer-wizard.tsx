"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, ImageUp, LoaderCircle } from "lucide-react";
import type { DbStyle } from "@/lib/catalog";
import { BeforeAfter } from "@/components/before-after";
import { LeadForm } from "@/components/lead-form";
import { Button } from "@/components/ui/button";

type Output = {
  styleId: string;
  styleName: string;
  url: string;
  preview?: boolean;
};

const STEPS = [
  { n: 1, label: "Photo" },
  { n: 2, label: "Doors" },
  { n: 3, label: "Generate" },
  { n: 4, label: "Compare" },
] as const;

export function VisualizerWizard({
  styles,
  initialStyle,
  live,
}: {
  styles: DbStyle[];
  initialStyle?: string;
  live: boolean;
}) {
  const kitchens = useMemo(
    () => styles.filter((style) => style.room === "kitchen"),
    [styles],
  );
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sample, setSample] = useState(false);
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

  function onFile(next: File | null, fromSample = false) {
    setFile(next);
    setSample(fromSample);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(next ? URL.createObjectURL(next) : null);
  }

  async function useSampleKitchen() {
    const res = await fetch("/images/home/hero.jpg");
    const blob = await res.blob();
    onFile(
      new File([blob], "sample-kitchen.jpg", {
        type: blob.type || "image/jpeg",
      }),
      true,
    );
  }

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((id) => id !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
  }

  function go(next: number) {
    if (next === 1) setStep(1);
    if (next === 2 && file) setStep(2);
    if (next === 3 && file && selected.length) setStep(3);
    if (next === 4 && session) setStep(4);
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
      setStep(4);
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

  return (
    <div className="bg-ivory">
      <div className="px-6 pb-6 pt-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-navy/50">
          Kitchen visualizer
        </p>
        <h1 className="mt-2 font-heading text-4xl font-semibold md:text-5xl">
          Your room. Our doors.
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-base font-medium text-navy/70">
          Upload a kitchen photo, pick up to three JSI styles, then send the
          comparison to a dealer.
        </p>
        {preselected && step < 4 ? (
          <p className="mt-3 text-sm font-medium text-navy/55">
            {preselected.name} is already on your list.
          </p>
        ) : null}
        <ol className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-1 sm:gap-2">
          {STEPS.map((item, index) => {
            const done = step > item.n || (item.n === 4 && session);
            const current = step === item.n;
            const clickable =
              item.n === 1 ||
              (item.n === 2 && file) ||
              (item.n === 3 && file && selected.length > 0) ||
              (item.n === 4 && session);
            return (
              <li key={item.n} className="flex min-w-0 items-center gap-1 sm:gap-2">
                {index > 0 ? (
                  <span className="hidden h-px w-6 bg-navy/15 sm:block" />
                ) : null}
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => go(item.n)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
                    current
                      ? "bg-navy text-ivory"
                      : done
                        ? "bg-stone text-navy"
                        : "text-navy/35"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
        {!live ? (
          <p className="mx-auto mt-4 max-w-md text-xs text-navy/45">
            Live generation is not connected yet — you’ll see catalog previews
            until Cloud API keys are added.
          </p>
        ) : null}
      </div>

      {step < 4 ? (
        <div className="grid gap-[10px] p-[10px] lg:grid-cols-2">
          <div className="relative min-h-[48vh] overflow-hidden bg-stone">
            <label className="flex h-full min-h-[48vh] cursor-pointer flex-col items-center justify-center">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Your kitchen"
                  className="h-full min-h-[48vh] w-full object-cover"
                />
              ) : (
                <span className="flex flex-col items-center px-6 text-center text-navy/70">
                  <ImageUp className="mb-4 size-8 text-navy/40" strokeWidth={1.5} />
                  <span className="font-heading text-2xl text-navy">
                    Drop in a kitchen photo
                  </span>
                  <span className="mt-2 block text-sm text-navy/50">
                    Wide shot of the run. JPG, PNG, or WebP · 10MB max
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
            {busy ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy/55 px-6 text-center text-ivory backdrop-blur-[2px]">
                <LoaderCircle className="size-8 animate-spin" />
                <p className="mt-4 font-heading text-2xl">Rendering your kitchen</p>
                <p className="mt-2 text-sm text-ivory/75">
                  {picked.length} door{picked.length === 1 ? "" : "s"} · about a
                  minute
                </p>
              </div>
            ) : null}
          </div>

          <div className="bg-ivory">
            {step === 1 ? (
              <div className="flex min-h-[48vh] flex-col justify-end px-6 py-10">
                <p className="font-heading text-3xl font-semibold">
                  Start with a photo.
                </p>
                <p className="mt-3 max-w-md font-medium text-navy/70">
                  A wide shot of the cabinet run works best — island, perimeter,
                  or both. We’ll keep the room, light, and layout.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  <Button
                    size="lg"
                    className="w-full px-6 md:w-auto"
                    disabled={!file}
                    onClick={() => setStep(2)}
                  >
                    Choose cabinet styles
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-9 px-6"
                    onClick={useSampleKitchen}
                  >
                    {sample ? "Sample kitchen loaded" : "Try a sample kitchen"}
                  </Button>
                </div>
                {file ? (
                  <p className="mt-4 text-xs font-medium text-navy/45">
                    {sample
                      ? "Using a JSI sample photo — swap it anytime."
                      : "Photo ready. Your upload is only used for this design."}
                  </p>
                ) : null}
              </div>
            ) : null}

            {step === 2 ? (
              <div className="pb-28 md:pb-8">
                <div className="px-4 pt-5 sm:px-0">
                  <p className="font-heading text-2xl font-semibold">
                    Pick 1 to 3 doors.
                  </p>
                  <p className="mt-1 text-sm font-medium text-navy/60">
                    We’ll generate each one on your photo.
                  </p>
                  {picked.length ? (
                    <p className="mt-3 text-sm font-medium text-navy/70">
                      {picked.map((style) => style.name).join(" · ")}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-[10px]">
                  {kitchens.map((style) => {
                    const on = selected.includes(style.slug);
                    const locked = !on && selected.length >= 3;
                    return (
                      <button
                        key={style.slug}
                        type="button"
                        disabled={locked}
                        onClick={() => toggle(style.slug)}
                        className={`relative min-h-[28vh] overflow-hidden text-left transition-[box-shadow,opacity] duration-300 ${
                          on ? "ring-2 ring-navy" : locked ? "opacity-40" : ""
                        }`}
                      >
                        <div
                          className="absolute inset-0 bg-cover bg-center"
                          style={{ backgroundImage: `url(${style.door_image})` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
                        {on ? (
                          <span className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-ivory text-navy">
                            <Check className="size-4" strokeWidth={2.2} />
                          </span>
                        ) : null}
                        <div className="relative flex h-full min-h-[28vh] items-end p-4">
                          <div>
                            <p className="font-heading text-lg font-semibold text-ivory">
                              {style.name}
                            </p>
                            <p className="text-xs font-medium text-ivory/70">
                              {style.finish}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-ivory/90 px-4 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:px-0 md:py-6">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="h-9 px-6"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      className="h-9 flex-1 px-6"
                      disabled={selected.length === 0}
                      onClick={() => setStep(3)}
                    >
                      Continue ({selected.length})
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="flex min-h-[48vh] flex-col justify-end px-6 py-10 text-left">
                <p className="font-heading text-3xl font-semibold">
                  Ready to render.
                </p>
                <p className="mt-3 font-medium text-navy/70">
                  We’ll generate {selected.length} renovation
                  {selected.length === 1 ? "" : "s"} from your photo, then you
                  can send the favorite to a dealer.
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {picked.map((style) => (
                    <li
                      key={style.slug}
                      className="rounded-full bg-stone px-3 py-1 text-sm font-medium text-navy"
                    >
                      {style.name}
                    </li>
                  ))}
                </ul>
                {error ? (
                  <p className="mt-4 text-sm text-destructive">{error}</p>
                ) : null}
                <Button
                  size="lg"
                  className="mt-8 w-full px-6 md:w-auto"
                  disabled={busy}
                  onClick={generate}
                >
                  {busy ? "Generating…" : "Generate kitchens"}
                </Button>
                <button
                  className="mt-4 text-sm font-medium text-navy/50 transition-colors hover:text-navy"
                  onClick={() => setStep(2)}
                  disabled={busy}
                >
                  Change styles
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {step === 4 && session && output ? (
        <div className="pb-16">
          <BeforeAfter
            before={session.sourceUrl || preview || ""}
            after={output.url}
            afterLabel={`${output.styleName}${output.preview ? " · preview" : ""}`}
          />
          <div className="mt-6 flex flex-wrap justify-center gap-2 px-4">
            {session.outputs.map((item, index) => (
              <button
                key={item.styleId}
                onClick={() => setActive(index)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
                  index === active
                    ? "bg-navy text-ivory hover:bg-brass hover:text-navy"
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
                setStep(2);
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
        </div>
      ) : null}
    </div>
  );
}
