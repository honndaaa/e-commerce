import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandsSection } from "@/components/home/BrandsSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { HeroSlider } from "@/components/home/HeroSlider";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { WhyShopSection } from "@/components/home/WhyShopSection";
import {
  BrandsGridSkeleton,
  CategoryStripSkeleton,
  ProductGridSkeleton,
} from "@/components/products/Skeletons";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <HeroSlider />

      <section aria-labelledby="home-categories-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2
              id="home-categories-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
            >
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore curated collections across every department.
            </p>
          </div>
          <Link
            href="/categories"
            className="shrink-0 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
          >
            All categories &rarr;
          </Link>
        </div>

        <Suspense fallback={<CategoryStripSkeleton />}>
          <CategoriesSection />
        </Suspense>
      </section>

      <section aria-labelledby="home-featured-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2
              id="home-featured-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
            >
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Customer favorites and top-selling items across the store.
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
          >
            View all products &rarr;
          </Link>
        </div>

        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <FeaturedProductsSection />
        </Suspense>
      </section>

      <section aria-labelledby="home-brands-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2
              id="home-brands-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
            >
              Popular Brands
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Shop authentic collections directly from leading labels.
            </p>
          </div>
          <Link
            href="/brands"
            className="shrink-0 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
          >
            All brands &rarr;
          </Link>
        </div>

        <Suspense fallback={<BrandsGridSkeleton count={12} />}>
          <BrandsSection />
        </Suspense>
      </section>

      <WhyShopSection />

      <NewsletterSection />
    </div>
  );
}
