"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Brand, Category } from "@/types/api";

export interface ActiveProductFilters {
  keyword: string;
  category: string;
  brand: string;
  subcategory: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
}

interface ProductsFiltersProps {
  categories: Category[];
  brands: Brand[];
  currentFilters: ActiveProductFilters;
}

const SORT_OPTIONS = [
  { value: "", label: "Recommended" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
  { value: "-createdAt", label: "Newest" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
] as const;

export function ProductsFilters({
  categories,
  brands,
  currentFilters,
}: ProductsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSearchFocusedRef = useRef(false);
  const isMinFocusedRef = useRef(false);
  const isMaxFocusedRef = useRef(false);

  const [searchValue, setSearchValue] = useState(currentFilters.keyword);
  const [minPriceValue, setMinPriceValue] = useState(currentFilters.minPrice);
  const [maxPriceValue, setMaxPriceValue] = useState(currentFilters.maxPrice);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isSearchFocusedRef.current || currentFilters.keyword === "") {
      setSearchValue(currentFilters.keyword);
    }
  }, [currentFilters.keyword]);

  useEffect(() => {
    if (!isMinFocusedRef.current || currentFilters.minPrice === "") {
      setMinPriceValue(currentFilters.minPrice);
    }
  }, [currentFilters.minPrice]);

  useEffect(() => {
    if (!isMaxFocusedRef.current || currentFilters.maxPrice === "") {
      setMaxPriceValue(currentFilters.maxPrice);
    }
  }, [currentFilters.maxPrice]);

  const pushFilters = (
    overrides: Partial<ActiveProductFilters>,
    method: "push" | "replace" = "push",
  ) => {
    const merged: ActiveProductFilters = {
      ...currentFilters,
      keyword: searchValue,
      minPrice: minPriceValue,
      maxPrice: maxPriceValue,
      ...overrides,
    };

    const params = new URLSearchParams();
    if (merged.keyword.trim()) params.set("keyword", merged.keyword.trim());
    if (merged.category) params.set("category", merged.category);
    if (merged.brand) params.set("brand", merged.brand);
    if (merged.subcategory) params.set("subcategory", merged.subcategory);
    if (merged.sort) params.set("sort", merged.sort);
    if (merged.minPrice.trim()) params.set("minPrice", merged.minPrice.trim());
    if (merged.maxPrice.trim()) params.set("maxPrice", merged.maxPrice.trim());

    const queryString = params.toString();
    const target = queryString ? `${pathname}?${queryString}` : pathname;

    startTransition(() => {
      if (method === "replace") {
        router.replace(target);
      } else {
        router.push(target);
      }
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      pushFilters({ keyword: value }, "replace");
    }, 350);
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    pushFilters({ keyword: searchValue }, "push");
  };

  const handleClearAll = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setSearchValue("");
    setMinPriceValue("");
    setMaxPriceValue("");
    startTransition(() => {
      router.push(pathname);
    });
  };

  const hasActiveFilters = Boolean(
    searchValue.trim() ||
      currentFilters.category ||
      currentFilters.brand ||
      currentFilters.subcategory ||
      currentFilters.sort ||
      minPriceValue.trim() ||
      maxPriceValue.trim(),
  );

  return (
    <section
      aria-label="Filter and sort products"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <form onSubmit={handleSearchSubmit} className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="products-search" className="sr-only">
            Search products
          </label>
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
              />
            </svg>
            <input
              id="products-search"
              type="search"
              value={searchValue}
              onFocus={() => {
                isSearchFocusedRef.current = true;
              }}
              onBlur={() => {
                isSearchFocusedRef.current = false;
              }}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search products by title or brand..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </form>

        <div>
          <label htmlFor="products-category" className="sr-only">
            Category
          </label>
          <select
            id="products-category"
            value={currentFilters.category}
            onChange={(event) =>
              pushFilters({ category: event.target.value, subcategory: "" })
            }
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="products-brand" className="sr-only">
            Brand
          </label>
          <select
            id="products-brand"
            value={currentFilters.brand}
            onChange={(event) => pushFilters({ brand: event.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">All Brands</option>
            {brands.map((brand) => (
              <option key={brand._id} value={brand._id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="products-min-price" className="sr-only">
            Minimum price
          </label>
          <input
            id="products-min-price"
            type="number"
            min={0}
            inputMode="numeric"
            value={minPriceValue}
            onFocus={() => {
              isMinFocusedRef.current = true;
            }}
            onChange={(event) => setMinPriceValue(event.target.value)}
            onBlur={() => {
              isMinFocusedRef.current = false;
              if (minPriceValue.trim() !== currentFilters.minPrice) {
                pushFilters({ minPrice: minPriceValue });
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                pushFilters({ minPrice: minPriceValue });
              }
            }}
            placeholder="Min EGP"
            className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          <span className="text-xs text-slate-400">-</span>
          <label htmlFor="products-max-price" className="sr-only">
            Maximum price
          </label>
          <input
            id="products-max-price"
            type="number"
            min={0}
            inputMode="numeric"
            value={maxPriceValue}
            onFocus={() => {
              isMaxFocusedRef.current = true;
            }}
            onChange={(event) => setMaxPriceValue(event.target.value)}
            onBlur={() => {
              isMaxFocusedRef.current = false;
              if (maxPriceValue.trim() !== currentFilters.maxPrice) {
                pushFilters({ maxPrice: maxPriceValue });
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                pushFilters({ maxPrice: maxPriceValue });
              }
            }}
            placeholder="Max EGP"
            className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label htmlFor="products-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="products-sort"
            value={currentFilters.sort}
            onChange={(event) => pushFilters({ sort: event.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value || "default"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(hasActiveFilters || isPending) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <div className="text-slate-500">
            {isPending ? "Updating results..." : "Filters applied to URL"}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="font-semibold text-rose-600 transition hover:text-rose-700 hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
