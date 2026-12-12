"use client";

import Link from "next/link";

export default function Hero({ search, onSearchChange }) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-orange-50 via-orange-100 to-amber-100">
      <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-orange-200/50 sm:right-8 sm:top-8 sm:h-96 sm:w-96" />
      <div aria-hidden="true" className="absolute bottom-0 right-[18%] -z-10 h-24 w-24 rounded-full bg-amber-200/60 blur-2xl sm:h-40 sm:w-40" />

      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-24">
        <div className="max-w-2xl">
          <p className="inline-flex min-h-9 items-center rounded-full border border-orange-200 bg-white/70 px-4 text-sm font-semibold text-orange-800">
            Your neighbourhood, delivered
          </p>
          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl">
            Good things are closer than you think.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-neutral-700 sm:text-lg">
            Discover local food, drinks and parcels from trusted vendors in Lilongwe, Blantyre and beyond.
          </p>

          <div className="mt-7 rounded-2xl border border-white/80 bg-white p-2 shadow-lg shadow-orange-900/10 sm:flex sm:items-center">
            <label htmlFor="product-search" className="sr-only">
              Search products and vendors
            </label>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="What are you looking for?"
              className="min-h-12 w-full rounded-xl border-0 bg-transparent px-3 text-base text-neutral-900 outline-none placeholder:text-neutral-500 focus-visible:ring-2 focus-visible:ring-brand sm:flex-1"
            />
            <a
              href="#products"
              className="mt-2 flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 text-center font-semibold text-white transition hover:bg-orange-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:mt-0"
            >
              Browse products
            </a>
          </div>

          <Link
            href="/register"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl px-2 font-semibold text-neutral-800 underline decoration-orange-400 decoration-2 underline-offset-4 transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Become a vendor or rider
            <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </div>

        <div className="relative hidden min-h-[320px] items-center justify-center lg:flex" aria-hidden="true">
          <div className="absolute h-72 w-72 rounded-full border border-orange-300/70" />
          <div className="absolute h-56 w-56 rounded-full border border-orange-300/70" />
          <div className="relative flex h-48 w-48 items-center justify-center rounded-[2.5rem] bg-white/80 text-8xl shadow-2xl shadow-orange-900/10">
            🛵
          </div>
          <div className="absolute right-8 top-12 rounded-2xl border border-white bg-white px-4 py-3 text-sm font-semibold text-neutral-800 shadow-lg">
            Made nearby <span className="ml-1">📍</span>
          </div>
          <div className="absolute bottom-10 left-4 rounded-2xl border border-white bg-white px-4 py-3 text-sm font-semibold text-neutral-800 shadow-lg">
            On its way <span className="ml-1">📦</span>
          </div>
        </div>
      </div>
    </section>
  );
}
