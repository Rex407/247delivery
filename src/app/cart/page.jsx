"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function CartPage() {
  const { items, updateQty, removeItem, total, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const placeOrder = async () => {
    if (!user) return router.push("/login");
    if (!address) return setError("Add a delivery address");

    setPlacing(true);
    setError("");
    try {
      await api.post("/orders", {
        items: items.map((i) => ({
          product: i.product.id,
          name: i.product.name,
          price: i.product.price,
          qty: i.qty,
        })),
        totalAmount: total,
        deliveryAddress: address,
        paymentMethod,
      });
      clearCart();
      router.push("/orders");
    } catch (err) {
      setError(err.data?.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Your cart</h1>

        {items.length === 0 ? (
          <p className="text-neutral-400">Your cart is empty.</p>
        ) : (
          <div className="space-y-4">
            {items.map((i) => (
              <div
                key={i.product.id}
                className="flex items-center justify-between border-b border-neutral-200 pb-4"
              >
                <div>
                  <p className="font-medium">{i.product.name}</p>
                  <p className="text-sm text-neutral-500">
                    MWK {i.product.price?.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    value={i.qty}
                    onChange={(e) => updateQty(i.product.id, Number(e.target.value))}
                    className="w-16 border border-neutral-300 rounded p-1 text-center"
                  />
                  <button
                    onClick={() => removeItem(i.product.id)}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-4">
              <textarea
                placeholder="Delivery address"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <select
                className="border border-neutral-300 rounded-lg p-3 w-full mt-3"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash on delivery</option>
                <option value="airtel_money">Airtel Money</option>
                <option value="mpamba">Mpamba</option>
              </select>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex items-center justify-between pt-4">
              <span className="text-lg font-bold">Total: MWK {total.toLocaleString()}</span>
              <button
                onClick={placeOrder}
                disabled={placing}
                className="bg-brand text-white px-6 py-3 rounded-full font-medium hover:opacity-90 disabled:opacity-50"
              >
                {placing ? "Placing order…" : "Place order"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
