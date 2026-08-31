"use client";

import { useEffect, useState } from "react";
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

  if (ready && user && user.role !== "customer") return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-bold tracking-tight">Delivery App</h1>
        <p className="mt-2 text-neutral-500">Food and parcel delivery platform</p>

        {loading && <p className="mt-10 text-neutral-400">Loading products…</p>}
        {error && <p className="mt-10 text-red-500">{error}</p>}

        {!loading && !error && products.length === 0 && (
          <p className="mt-10 text-neutral-400">
            No products yet. Add one from a vendor account.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </main>
    </div>
  );
}
