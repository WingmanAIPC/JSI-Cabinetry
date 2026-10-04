// Shown the instant a tab is tapped, while the server renders the screen.
export default function RepLoading() {
  return (
    <div data-still aria-busy="true" aria-live="polite" className="pt-5 lg:pt-10">
      <span className="sr-only">Loading…</span>
      <div className="rep-skeleton h-3 w-24 rounded-full" />
      <div className="rep-skeleton mt-3 h-8 w-48 rounded-full" />
      <div className="rep-skeleton mt-6 h-44 rounded-[28px]" />
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="rep-skeleton h-28 rounded-3xl" />
        ))}
      </div>
      <div className="rep-skeleton mt-4 h-64 rounded-3xl" />
    </div>
  );
}
