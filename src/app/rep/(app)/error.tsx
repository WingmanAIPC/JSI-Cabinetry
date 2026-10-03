"use client";

// Failures surface here without detail: the cause stays in the server log,
// keyed by the digest, and never reaches the browser.
export default function RepError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-sm py-24 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/45">
        Something went wrong
      </p>
      <h1 className="mt-2 font-heading text-3xl tracking-tight text-navy">
        That screen didn&apos;t load
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-navy/60">
        Nothing was lost. Try again, and if it keeps happening send this reference to support.
      </p>
      {error.digest ? (
        <p className="mt-3 font-mono text-xs text-navy/45">Ref {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-11 items-center rounded-full bg-navy px-5 text-sm font-semibold text-ivory"
      >
        Try again
      </button>
    </div>
  );
}
