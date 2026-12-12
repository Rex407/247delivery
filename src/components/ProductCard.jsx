"use client";

import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-md">
      <div className="aspect-square bg-neutral-100 flex items-center justify-center overflow-hidden">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-neutral-400 text-sm">No image</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-neutral-400 mb-1">
          {product.category || "General"}
        </p>
        <h3 className="font-semibold">{product.name}</h3>
        <p className="mt-1 text-sm text-neutral-500">
          {product.vendor?.name || "Local vendor"}
        </p>
        {product.popularityCount > 0 && (
          <p className="mt-1 text-xs font-medium text-orange-800">
            Popular · {product.popularityCount} recent {product.popularityCount === 1 ? "order" : "orders"}
          </p>
        )}
        <p className="text-sm text-neutral-500 line-clamp-2 mt-1">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="font-bold">MWK {product.price?.toLocaleString()}</span>
          <button
            type="button"
            onClick={() => addItem(product)}
            className="min-h-11 rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:opacity-90"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
