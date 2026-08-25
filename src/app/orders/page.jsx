"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const STATUS_LABEL = {
  pending: "Pending",
  accepted: "Accepted",
  picked_up: "Picked up",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrdersPage() {
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) return;

    const load = () => api.get("/orders").then(setOrders).catch(() => {});
    load();

    // Vercel's serverless functions don't hold persistent socket connections,
    // so live status is done with light polling instead of Socket.IO.
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [user]);

  if (!ready) return null;

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <p className="max-w-3xl mx-auto px-6 py-10 text-neutral-400">
          Sign in to view your orders.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Your orders</h1>

        {orders.length === 0 && <p className="text-neutral-400">No orders yet.</p>}

        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="border border-neutral-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                <span className="text-xs font-medium bg-neutral-100 px-2 py-1 rounded-full">
                  {STATUS_LABEL[o.status] || o.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-600">{o.deliveryAddress}</p>
              <p className="mt-1 font-bold">MWK {o.totalAmount?.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
