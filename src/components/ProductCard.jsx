"use client";

import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-white hover:shadow-md transition-shadow">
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
        <p className="text-sm text-neutral-500 line-clamp-2 mt-1">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="font-bold">MWK {product.price?.toLocaleString()}</span>
          <button
            onClick={() => addItem(product)}
            className="bg-black text-white text-sm px-4 py-2 rounded-full hover:bg-brand transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
