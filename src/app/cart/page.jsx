"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="mb-6 text-3xl font-bold">Your cart</h1>

        {items.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-2xl text-brand" aria-hidden="true">
              +
            </div>
            <h2 className="mt-4 text-lg font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-neutral-500">Browse the menu and add something you love.</p>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-6 font-semibold text-white hover:opacity-90"
            >
              Browse products
            </Link>
          </section>
        ) : (
          <div className="space-y-4">
            {items.map((i) => (
              <div
                key={i.product.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="font-medium">{i.product.name}</p>
                  <p className="text-sm text-neutral-500">
                    MWK {i.product.price?.toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-neutral-800">
                    Subtotal: MWK {(i.product.price * i.qty).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQty(i.product.id, i.qty - 1)}
                    disabled={i.qty <= 1}
                    aria-label={`Decrease ${i.product.name} quantity`}
                    className="h-11 w-11 rounded-full border border-neutral-300 text-xl font-medium disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="min-w-6 text-center font-semibold" aria-live="polite">
                    {i.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(i.product.id, i.qty + 1)}
                    aria-label={`Increase ${i.product.name} quantity`}
                    className="h-11 w-11 rounded-full border border-neutral-300 text-xl font-medium hover:border-brand"
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(i.product.id)}
                    className="ml-1 min-h-11 px-1 text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-neutral-200 bg-white p-4">
              <p className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span>MWK {total.toLocaleString()}</span>
              </p>
              {user ? (
                <>
                  <textarea
                    placeholder="Delivery address"
                    aria-label="Delivery address"
                    className="mt-4 w-full rounded-lg border border-neutral-300 p-3"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  <select
                    aria-label="Payment method"
                    className="mt-3 w-full rounded-lg border border-neutral-300 p-3"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="cash">Cash on delivery</option>
                    <option value="airtel_money">Airtel Money</option>
                    <option value="mpamba">Mpamba</option>
                  </select>
                </>
              ) : (
                <div className="mt-4 rounded-xl bg-orange-50 p-4">
                  <p className="font-semibold text-neutral-900">Ready to place your order?</p>
                  <p className="mt-1 text-sm leading-6 text-neutral-700">
                    Create a customer account or sign in to add your delivery details and checkout. Your cart will be here when you return.
                  </p>
                </div>
              )}
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-lg font-bold">Total: MWK {total.toLocaleString()}</span>
              {user ? (
                <button
                  onClick={placeOrder}
                  disabled={placing}
                  className="min-h-12 rounded-full bg-brand px-6 font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  {placing ? "Placing order…" : "Place order"}
                </button>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/register?next=%2Fcart"
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-6 text-center font-semibold text-white hover:opacity-90"
                  >
                    Create account to order
                  </Link>
                  <Link
                    href="/login?next=%2Fcart"
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-neutral-300 bg-white px-5 text-center font-semibold text-neutral-800 hover:border-brand"
                  >
                    Sign in
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
