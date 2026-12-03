import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <span>
                Fresh<span className="text-emerald-600">Cart</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Modern online storefront built with Next.js App Router,
              TypeScript, NextAuth, and Server Actions.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-emerald-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-600">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-emerald-600">
                  Brands
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/cart" className="hover:text-emerald-600">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-emerald-600">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-emerald-600">
                  Orders
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-emerald-600">
                  Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Payments</h3>
            <p className="mt-3 text-sm text-slate-500">
              Cash on delivery &amp; secure online card checkout powered by
              Stripe.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-700">
              <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1">
                Cash on Delivery
              </span>
              <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1">
                Visa / Mastercard
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} FreshCart Store. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
