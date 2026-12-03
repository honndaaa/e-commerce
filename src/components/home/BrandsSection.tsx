import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { getBrands } from "@/services/brands";

export async function BrandsSection() {
  const response = await getBrands({ limit: 12 });
  const brands = response.data;

  if (brands.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
        No brands available right now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {brands.map((brand) => (
        <Link
          key={brand._id}
          href={`/brands/${brand._id}`}
          className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:shadow-md"
        >
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-slate-50">
            <SafeImage
              src={brand.image}
              alt={brand.name}
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
              className="object-contain p-2 transition duration-300 group-hover:scale-105"
              fallbackText={brand.name}
              fallbackClassName="text-xs font-semibold text-slate-400"
            />
          </div>
          <span className="mt-2.5 w-full truncate text-center text-xs font-semibold text-slate-700 transition group-hover:text-emerald-700">
            {brand.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
