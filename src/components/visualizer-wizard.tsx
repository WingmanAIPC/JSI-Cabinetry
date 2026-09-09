"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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

export function VisualizerWizard({
  styles,
  initialStyle,
}: {
  styles: DbStyle[];
  initialStyle?: string;
}) {
  const kitchens = useMemo(
    () => styles.filter((style) => style.room === "kitchen"),
    [styles],
  );
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(
    initialStyle ? [initialStyle] : [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{
    shareId: string;
    sourceUrl: string;
    outputs: Output[];
  } | null>(null);
  const [active, setActive] = useState(0);

  function onFile(next: File | null) {
    setFile(next);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(next ? URL.createObjectURL(next) : null);
  }

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((id) => id !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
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

  const output = session?.outputs[active];

  return (
    <div className="bg-ivory">
      <div className="px-6 pb-4 pt-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-navy/50">
          Kitchen visualizer
        </p>
        <h1 className="mt-2 font-heading text-4xl md:text-5xl">
          Your room. Our doors.
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-navy/70">
          Upload a photo, pick up to three JSI styles, and compare renovations.
        </p>
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-navy/40">
          {step} / 4
        </p>
      </div>

      {step < 4 ? (
        <div className="grid gap-[10px] p-[10px] lg:grid-cols-2">
          <div className="min-h-[48vh] overflow-hidden bg-stone">
            <label className="flex h-full min-h-[48vh] cursor-pointer flex-col items-center justify-center">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Your kitchen"
                  className="h-full min-h-[48vh] w-full object-cover"
                />
              ) : (
                <span className="px-6 text-center text-navy/70">
                  Tap to upload a kitchen photo
                  <span className="mt-2 block text-xs text-navy/40">
                    JPG, PNG, or WebP · 10MB max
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
          </div>

          <div className="bg-ivory">
            {step === 1 ? (
              <div className="flex min-h-[48vh] flex-col justify-end px-6 py-10">
                <p className="font-heading text-3xl">Start with a photo.</p>
                <p className="mt-3 max-w-md text-navy/70">
                  A wide shot of the run of cabinets works best — island,
                  perimeter, or both.
                </p>
                <Button
                  className="mt-8 w-full rounded-full bg-navy text-ivory md:w-auto"
                  disabled={!file}
                  onClick={() => setStep(2)}
                >
                  Choose cabinet styles
                </Button>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="pb-28 md:pb-8">
                <div className="grid grid-cols-2 gap-[10px]">
                  {kitchens.map((style) => {
                    const on = selected.includes(style.slug);
                    return (
                      <button
                        key={style.slug}
                        type="button"
                        onClick={() => toggle(style.slug)}
                        className={`relative min-h-[28vh] overflow-hidden text-left ${
                          on ? "ring-2 ring-navy" : ""
                        }`}
                      >
                        <div
                          className="absolute inset-0 bg-cover bg-center"
                          style={{ backgroundImage: `url(${style.door_image})` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/75 to-transparent" />
                        <div className="relative flex h-full min-h-[28vh] items-end p-4">
                          <div>
                            <p className="font-heading text-lg text-ivory">
                              {style.name}
                            </p>
                            <p className="text-xs text-ivory/70">{style.finish}</p>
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
                      className="rounded-full"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1 rounded-full bg-navy text-ivory"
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
                <p className="text-navy/70">
                  We’ll generate {selected.length} renovation
                  {selected.length === 1 ? "" : "s"} from your photo.
                </p>
                {error ? (
                  <p className="mt-4 text-sm text-destructive">{error}</p>
                ) : null}
                <Button
                  className="mt-8 w-full rounded-full bg-navy text-ivory"
                  disabled={busy}
                  onClick={generate}
                >
                  {busy ? "Generating…" : "Generate"}
                </Button>
                <button
                  className="mt-4 text-sm text-navy/50"
                  onClick={() => setStep(2)}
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
                className={`rounded-full px-4 py-2 text-sm ${
                  index === active
                    ? "bg-navy text-ivory"
                    : "border border-navy/20"
                }`}
              >
                {item.styleName}
              </button>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-navy/60">
            Share this design:{" "}
            <Link className="underline" href={`/visualizer/${session.shareId}`}>
              /visualizer/{session.shareId}
            </Link>
          </p>
          <div className="mx-auto mt-10 max-w-lg px-6">
            <h2 className="mb-4 text-center font-heading text-3xl">
              Send this to a dealer
            </h2>
            <LeadForm type="homeowner" sessionId={session.shareId} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
