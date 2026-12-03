import { ProductCard } from "@/components/products/ProductCard";
import { getProducts } from "@/services/products";
import { getWishlistProductIds } from "@/services/wishlist";

export async function FeaturedProductsSection() {
  const [response, wishlistIds] = await Promise.all([
    getProducts({ sort: "-sold", limit: 8 }),
    getWishlistProductIds(),
  ]);
  const products = response.data;

  if (products.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
        No featured products available right now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          isWishlisted={wishlistIds.has(product._id)}
        />
      ))}
    </div>
  );
}
