const SHOP_BENEFITS = [
  {
    title: "Fast Express Delivery",
    description:
      "Quick dispatch across Egypt with transparent order tracking from checkout to doorstep.",
    iconPath:
      "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0",
  },
  {
    title: "Secure Payments",
    description:
      "Choose Cash on Delivery or pay safely online by card through encrypted Stripe checkout.",
    iconPath:
      "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  },
  {
    title: "Verified Quality",
    description:
      "Authentic products from trusted brands with verified customer ratings on every item.",
    iconPath:
      "M5 13l4 4L19 7",
  },
  {
    title: "14-Day Easy Returns",
    description:
      "Shop with confidence knowing eligible items can be returned smoothly within 14 days.",
    iconPath:
      "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  },
] as const;

export function WhyShopSection() {
  return (
    <section aria-labelledby="why-shop-heading" className="py-2">
      <div className="mb-6">
        <h2
          id="why-shop-heading"
          className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
        >
          Why Shop with FreshCart
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Built for reliability, speed, and peace of mind.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SHOP_BENEFITS.map((benefit) => (
          <div
            key={benefit.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={benefit.iconPath}
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {benefit.title}
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              {benefit.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
