"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import CtaCards from "@/components/home/CtaCards";
import Footer from "@/components/home/Footer";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import TrustStrip from "@/components/home/TrustStrip";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/constants";

const CATEGORY_SHORTCUTS = ["All", "Food", "Drinks", "Parcel"];

function categoryIcon(category) {
  const normalized = category.toLowerCase();
  if (normalized === "all") return "✨";
  if (normalized.includes("food")) return "🍲";
  if (normalized.includes("drink")) return "🥤";
  if (normalized.includes("parcel")) return "📦";
  return "🛍️";
}

function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="aspect-square bg-neutral-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/4 rounded bg-neutral-100" />
        <div className="h-5 w-2/3 rounded bg-neutral-100" />
        <div className="h-4 w-1/2 rounded bg-neutral-100" />
      </div>
    </div>
  );
}

export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Vendors, riders, and admins use their own dashboards.
  useEffect(() => {
    if (ready && user && user.role !== "customer") {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [ready, user, router]);

  useEffect(() => {
    api
      .get("/products")
      .then(setProducts)
      .catch(() => setError("Couldn't load products. Please try again in a moment."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const available = products
      .map((product) => product.category)
      .filter(Boolean);
    return [...new Set([...CATEGORY_SHORTCUTS, ...available])];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const searchableText = [
        product.name,
        product.description,
        product.vendor?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [products, search, category]);

  if (ready && user && user.role !== "customer") return null;

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />
      <main>
        <Hero search={search} onSearchChange={setSearch} />
        <TrustStrip />

        <section
          aria-labelledby="categories-heading"
          className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16"
        >
          <div className="mb-5">
            <p className="text-sm font-semibold text-brand">Find your next favourite</p>
            <h2 id="categories-heading" className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
              Browse by category
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {categories.map((item) => {
              const selected = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={selected}
                  className={`flex min-h-[76px] items-center gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                    selected
                      ? "border-orange-200 bg-orange-50 shadow-sm"
                      : "border-neutral-200 bg-white shadow-sm"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
                  >
                    {categoryIcon(item)}
                  </span>
                  <span className="font-semibold text-neutral-800">{item}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="products"
          aria-labelledby="products-heading"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand">Good things, close by</p>
              <h2 id="products-heading" className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                Popular right now
              </h2>
            </div>
            {!loading && !error && (
              <p className="text-sm text-neutral-500" aria-live="polite">
                {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
              </p>
            )}
          </div>

          {loading && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <ProductSkeleton key={index} />
              ))}
            </div>
          )}

          {!loading && error && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
              {error}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-lg font-semibold text-neutral-800">Good things are on the way</p>
              <p className="mt-2 text-sm text-neutral-600">There are no products to show just yet. Please check back soon.</p>
            </div>
          )}

          {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-lg font-semibold text-neutral-800">No matches this time</p>
              <p className="mt-2 text-sm text-neutral-600">Try another search or choose a different category.</p>
            </div>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <HowItWorks />
        <CtaCards />
      </main>
      <Footer />
    </div>
  );
}
