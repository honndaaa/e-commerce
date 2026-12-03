"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface HeroSlide {
  badge: string;
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  highlights: { label: string; value: string }[];
  gradientClass: string;
  badgeClass: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    badge: "New Season Arrivals",
    title: "Curated essentials for everyday living.",
    description:
      "Discover top-rated electronics, fashion, and home favorites with transparent pricing and fast nationwide shipping.",
    primaryCta: { label: "Shop All Products", href: "/products" },
    secondaryCta: { label: "Browse Categories", href: "/categories" },
    highlights: [
      { label: "Top Brands", value: "40+" },
      { label: "Fast Dispatch", value: "24h" },
      { label: "Checkout", value: "Cash & Card" },
    ],
    gradientClass:
      "from-emerald-50 via-white to-teal-50 border-emerald-100",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  {
    badge: "Best Sellers",
    title: "Shop customer favorites & top-rated picks.",
    description:
      "Compare verified ratings, filter instantly by brand or price range, and find the exact match for your budget.",
    primaryCta: { label: "Explore Top Rated", href: "/products?sort=-ratingsAverage" },
    secondaryCta: { label: "View Best Sellers", href: "/products?sort=-sold" },
    highlights: [
      { label: "Verified Reviews", value: "Real Ratings" },
      { label: "Smart Filters", value: "URL Synced" },
      { label: "Returns", value: "14 Days" },
    ],
    gradientClass: "from-slate-50 via-white to-emerald-50 border-slate-200",
    badgeClass: "bg-slate-900 text-white",
  },
  {
    badge: "Official Brands",
    title: "Authentic collections from leading brands.",
    description:
      "Browse official brand storefronts across electronics, sportswear, and accessories—all backed by secure checkout.",
    primaryCta: { label: "Explore Brands", href: "/brands" },
    secondaryCta: { label: "Newest Drops", href: "/products?sort=-createdAt" },
    highlights: [
      { label: "Authenticity", value: "100%" },
      { label: "Online Pay", value: "Stripe Ready" },
      { label: "Support", value: "7 Days" },
    ],
    gradientClass: "from-teal-50 via-white to-slate-50 border-teal-100",
    badgeClass: "bg-teal-100 text-teal-800",
  },
];

const SWIPER_STYLE: CSSProperties = {
  ["--swiper-theme-color" as string]: "#059669",
  ["--swiper-navigation-color" as string]: "#059669",
  ["--swiper-navigation-size" as string]: "22px",
  ["--swiper-pagination-bottom" as string]: "14px",
};

export function HeroSlider() {
  return (
    <section aria-label="Featured promotions" className="relative">
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        slidesPerView={1}
        loop
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation
        style={SWIPER_STYLE}
        className="overflow-hidden rounded-2xl [&_.swiper-button-next]:hidden sm:[&_.swiper-button-next]:flex [&_.swiper-button-prev]:hidden sm:[&_.swiper-button-prev]:flex"
      >
        {HERO_SLIDES.map((slide) => (
          <SwiperSlide key={slide.badge}>
            <div
              className={`grid grid-cols-1 items-center gap-6 rounded-2xl border bg-gradient-to-br px-5 py-7 pb-12 sm:gap-8 sm:px-12 sm:py-10 sm:pb-14 lg:grid-cols-12 lg:p-14 ${slide.gradientClass}`}
            >
              <div className="lg:col-span-7">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${slide.badgeClass}`}
                >
                  {slide.badge}
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {slide.title}
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                  {slide.description}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={slide.primaryCta.href}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    {slide.primaryCta.label}
                  </Link>
                  <Link
                    href={slide.secondaryCta.href}
                    className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    {slide.secondaryCta.label}
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                {slide.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/80 bg-white/85 p-3.5 shadow-xs backdrop-blur-xs sm:p-4"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-1 text-base font-bold text-slate-900 sm:text-lg">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
