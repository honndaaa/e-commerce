export default function AuthLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading authentication page"
      className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6"
    >
      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-slate-200" />
          <div className="h-4 w-64 max-w-full rounded-lg bg-slate-200" />
        </div>

        <div className="mt-6 space-y-4">
          <div className="space-y-2">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-10 w-full rounded-lg bg-slate-200" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-10 w-full rounded-lg bg-slate-200" />
          </div>
          <div className="pt-2">
            <div className="h-10 w-full rounded-lg bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
