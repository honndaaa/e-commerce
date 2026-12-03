"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { SafeImage } from "@/components/ui/SafeImage";
import type { Category } from "@/types/api";
import "swiper/css";
import "swiper/css/navigation";

interface CategoriesSliderProps {
  categories: Category[];
}

const SLIDER_STYLE: CSSProperties = {
  ["--swiper-theme-color" as string]: "#059669",
  ["--swiper-navigation-color" as string]: "#059669",
  ["--swiper-navigation-size" as string]: "20px",
};

export function CategoriesSlider({ categories }: CategoriesSliderProps) {
  if (categories.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
        No categories available at the moment.
      </p>
    );
  }

  return (
    <Swiper
      modules={[Navigation, Autoplay]}
      navigation
      autoplay={{ delay: 4500, disableOnInteraction: true }}
      spaceBetween={16}
      slidesPerView={2}
      breakpoints={{
        640: { slidesPerView: 3 },
        768: { slidesPerView: 4 },
        1024: { slidesPerView: 6 },
      }}
      style={SLIDER_STYLE}
      className="py-1"
    >
      {categories.map((category) => (
        <SwiperSlide key={category._id}>
          <Link
            href={`/categories/${category._id}`}
            className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-emerald-200 hover:shadow-md"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-50">
              <SafeImage
                src={category.image}
                alt={category.name}
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
                className="object-cover transition duration-300 group-hover:scale-105"
                fallbackText={category.name}
                fallbackClassName="text-xs font-semibold text-slate-400"
              />
            </div>
            <p className="mt-2.5 truncate text-center text-sm font-semibold text-slate-800 transition group-hover:text-emerald-700">
              {category.name}
            </p>
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
