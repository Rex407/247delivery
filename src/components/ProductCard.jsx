"use client";

import { useCart } from "@/context/CartContext";
import { formatMWK } from "@/lib/constants";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const soldOut = product.available === false;

  return (
    <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-white hover:shadow-md transition-shadow">
      <div className="relative aspect-square bg-neutral-100 flex items-center justify-center overflow-hidden">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover ${soldOut ? "opacity-50" : ""}`}
          />
        ) : (
          <span className="text-neutral-400 text-sm">No image</span>
        )}
        {soldOut && (
          <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
            Sold out
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-neutral-400 mb-1">
          {product.category || "General"}
        </p>
        <h3 className="font-semibold">{product.name}</h3>
        {product.vendor?.name && (
          <p className="text-xs text-neutral-500 mt-0.5">by {product.vendor.name}</p>
        )}
        <p className="text-sm text-neutral-500 line-clamp-2 mt-1">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="font-bold">{formatMWK(product.price)}</span>
          <button
            onClick={() => addItem(product)}
            disabled={soldOut}
            className="bg-black text-white text-sm px-4 py-2 rounded-full hover:bg-brand transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed"
          >
            {soldOut ? "Unavailable" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
