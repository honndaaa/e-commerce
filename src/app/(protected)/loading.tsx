export default function ProtectedLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading account section"
      className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="animate-pulse space-y-3">
        <div className="h-8 w-52 rounded-lg bg-slate-200" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="animate-pulse space-y-4 lg:col-span-8">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
        <div className="animate-pulse lg:col-span-4">
          <div className="h-64 rounded-2xl border border-slate-200 bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
