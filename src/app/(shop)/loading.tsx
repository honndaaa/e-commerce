import { ProductGridSkeleton } from "@/components/products/Skeletons";

export default function ShopLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading catalog"
      className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="animate-pulse space-y-3">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-slate-200" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
