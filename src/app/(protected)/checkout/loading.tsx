export default function CheckoutLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading checkout"
      className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
    >
      <div className="animate-pulse space-y-2">
        <div className="h-8 w-44 rounded-lg bg-slate-200" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="animate-pulse space-y-6 lg:col-span-8">
          <div className="h-52 rounded-2xl border border-slate-200 bg-slate-100" />
          <div className="h-96 rounded-2xl border border-slate-200 bg-slate-100" />
        </div>
        <div className="animate-pulse lg:col-span-4">
          <div className="h-80 rounded-2xl border border-slate-200 bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
