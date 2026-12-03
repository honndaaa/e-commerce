"use client";

import { useState } from "react";
import { toast } from "sonner";

export function NewsletterSection() {
  const [email, setEmail] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    toast.success("Subscribed! Watch your inbox for FreshCart updates.");
    setEmail("");
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-10 text-white sm:px-10 lg:px-12"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h2
            id="newsletter-heading"
            className="text-2xl font-bold tracking-tight"
          >
            Get deals &amp; new arrivals first
          </h2>
          <p className="mt-2 text-sm text-emerald-50">
            Subscribe to our newsletter for weekly offers, seasonal drops, and
            exclusive store promotions.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-white/20 bg-white/95 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-white/60"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
