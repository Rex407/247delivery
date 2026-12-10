"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/constants";

export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Vendors/riders/admins have their own dashboards — bounce them there
  // instead of showing the customer storefront.
  useEffect(() => {
    if (ready && user && user.role !== "customer") {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [ready, user, router]);

  useEffect(() => {
    api
      .get("/products")
      .then(setProducts)
      .catch(() => setError("Couldn't load products."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );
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
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Delivery App</h1>
        <p className="mt-2 text-neutral-500">Food and parcel delivery platform</p>

        <section className="mt-7" aria-label="Find products">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products or vendors"
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <div className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Filter by category">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  category === item
                    ? "border-brand bg-brand text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-brand"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {loading && (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading products">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-neutral-200">
                <div className="aspect-square bg-neutral-100" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/4 rounded bg-neutral-100" />
                  <div className="h-5 w-2/3 rounded bg-neutral-100" />
                  <div className="h-4 w-1/2 rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="mt-8 rounded-xl border border-dashed border-neutral-300 p-6 text-center text-neutral-500">
            No products yet. Check back soon.
          </p>
        )}
        {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
          <p className="mt-8 rounded-xl border border-dashed border-neutral-300 p-6 text-center text-neutral-500">
            No products match your search. Try another name or category.
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
    </div>
  );
}
