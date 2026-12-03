export default function OrdersLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading orders"
      className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
    >
      <div className="animate-pulse space-y-2">
        <div className="h-8 w-44 rounded-lg bg-slate-200" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-slate-200" />
      </div>

      <div className="animate-pulse space-y-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-56 rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    </div>
  );
}
