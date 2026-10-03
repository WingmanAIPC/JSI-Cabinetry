// Shown the instant a tab is tapped, while the server renders the screen.
export default function RepLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse pt-5 lg:pt-10">
      <span className="sr-only">Loading…</span>
      <div className="h-3 w-24 rounded-full bg-navy/10" />
      <div className="mt-3 h-8 w-48 rounded-full bg-navy/10" />
      <div className="mt-6 h-40 rounded-[28px] bg-navy/[0.07]" />
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 rounded-3xl bg-navy/[0.05]" />
        ))}
      </div>
      <div className="mt-4 h-64 rounded-3xl bg-navy/[0.05]" />
    </div>
  );
}
