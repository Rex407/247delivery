"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { STATUS_COLOR, STATUS_FLOW, STATUS_LABEL } from "@/lib/constants";

export default function OrdersPage() {
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    let active = true;
    const load = () =>
      api
        .get("/orders")
        .then((data) => {
          if (active) {
            setOrders(data);
            setError("");
          }
        })
        .catch(() => {
          if (active) setError("Couldn't load your orders. Check your connection and try again.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    load();

    // Vercel's serverless functions don't hold persistent socket connections,
    // so live status is done with light polling instead of Socket.IO.
    const interval = setInterval(load, 8000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user]);

  if (!ready) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-3xl animate-pulse px-4 py-8 sm:px-6">
          <div className="h-8 w-48 rounded bg-neutral-100" />
          <div className="mt-6 h-36 rounded-2xl bg-neutral-100" />
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <p className="rounded-xl border border-neutral-200 bg-white p-5 text-neutral-600">
            Sign in to view and track your orders.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="mb-2 text-3xl font-bold">Your orders</h1>
        <p className="mb-6 text-sm text-neutral-500">Order status refreshes automatically.</p>

        {loading && (
          <div className="space-y-4" aria-label="Loading orders">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="h-48 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}
        {!loading && !error && orders.length === 0 && (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500">
            No orders yet. Your placed orders will appear here.
          </p>
        )}

        <div className="space-y-4" aria-live="polite">
          {orders.map((o) => (
            <article key={o.id} className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLOR[o.status] || "bg-neutral-100 text-neutral-700"}`}>
                  {STATUS_LABEL[o.status] || o.status}
                </span>
              </div>
              <p className="mt-3 text-sm text-neutral-600">{o.deliveryAddress}</p>
              <p className="mt-1 font-bold">MWK {o.totalAmount?.toLocaleString()}</p>

              {o.status === "cancelled" ? (
                <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
                  This order was cancelled.
                </p>
              ) : (
                <ol className="mt-6 grid grid-cols-5" aria-label={`Order progress: ${STATUS_LABEL[o.status] || o.status}`}>
                  {STATUS_FLOW.map((status, index) => {
                    const currentIndex = STATUS_FLOW.indexOf(o.status);
                    const complete = index <= currentIndex;
                    return (
                      <li key={status} className="relative flex flex-col items-center text-center">
                        {index > 0 && (
                          <span
                            aria-hidden="true"
                            className={`absolute right-1/2 top-3 h-0.5 w-full ${
                              index <= currentIndex ? "bg-brand" : "bg-neutral-200"
                            }`}
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs ${
                            complete
                              ? "border-brand bg-brand text-white"
                              : "border-neutral-300 bg-white text-neutral-400"
                          }`}
                          aria-current={status === o.status ? "step" : undefined}
                        >
                          {complete ? "✓" : index + 1}
                        </span>
                        <span className={`mt-2 px-0.5 text-[10px] leading-tight sm:text-xs ${
                          status === o.status ? "font-bold text-neutral-900" : "text-neutral-500"
                        }`}>
                          {STATUS_LABEL[status]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              {o.rider && (
                <div className="mt-5 rounded-xl bg-orange-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Your rider
                  </p>
                  <p className="mt-1 font-medium">{o.rider.name}</p>
                  {o.rider.phone ? (
                    <a
                      href={`tel:${o.rider.phone}`}
                      className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand underline"
                    >
                      {o.rider.phone}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-neutral-500">Phone number not available</p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
