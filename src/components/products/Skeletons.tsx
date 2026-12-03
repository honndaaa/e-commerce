export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="aspect-[4/3] w-full rounded-xl bg-slate-200" />
          <div className="mt-4 flex justify-between">
            <div className="h-3 w-20 rounded bg-slate-200" />
            <div className="h-3 w-12 rounded bg-slate-200" />
          </div>
          <div className="mt-2.5 h-4 w-4/5 rounded bg-slate-200" />
          <div className="mt-1.5 h-4 w-2/3 rounded bg-slate-200" />
          <div className="mt-4 h-5 w-24 rounded bg-slate-200" />
          <div className="mt-3 h-9 w-full rounded-lg bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function CategoryStripSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-3"
        >
          <div className="aspect-square w-full rounded-xl bg-slate-200" />
          <div className="mx-auto mt-3 h-4 w-3/4 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function BrandsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading brands"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="aspect-[3/2] w-full rounded-xl bg-slate-200" />
          <div className="mx-auto mt-3 h-4 w-1/2 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function ProductReviewsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer reviews"
      className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-12"
    >
      <div className="animate-pulse space-y-4 lg:col-span-5">
        <div className="h-7 w-48 rounded bg-slate-200" />
        <div className="h-12 w-36 rounded bg-slate-200" />
        <div className="h-52 rounded-2xl bg-slate-200" />
      </div>
      <div className="animate-pulse space-y-4 lg:col-span-7">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}
