"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import RoleGuard from "@/components/RoleGuard";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { STATUS_LABEL, STATUS_COLOR } from "@/lib/constants";

const NEXT_STATUS = {
  picked_up: "on_the_way",
  on_the_way: "delivered",
};

function RiderDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  const load = () => api.get("/orders").then(setOrders);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const available = orders.filter((o) => !o.riderId && o.status === "accepted");
  const myDeliveries = orders.filter(
    (o) => o.riderId === user.id && !["delivered", "cancelled"].includes(o.status)
  );
  const completed = orders.filter((o) => o.riderId === user.id && o.status === "delivered");

  const claim = async (id) => {
    await api.patch(`/orders/${id}/status`, { riderId: user.id, status: "picked_up" });
    load();
  };

  const advance = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    await api.patch(`/orders/${order.id}/status`, { status: next });
    load();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-1">Rider dashboard</h1>
        <p className="text-neutral-500 mb-8">{user.name}</p>

        <section className="mb-10">
          <h2 className="font-semibold mb-3">Available for pickup ({available.length})</h2>
          {available.length === 0 && (
            <p className="text-neutral-400 text-sm">No orders ready for pickup right now.</p>
          )}
          <div className="space-y-3">
            {available.map((o) => (
              <div key={o.id} className="border border-neutral-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-neutral-600">{o.deliveryAddress}</p>
                <p className="mt-1 font-bold">MWK {o.totalAmount?.toLocaleString()}</p>
                <button
                  onClick={() => claim(o.id)}
                  className="mt-3 bg-brand text-white text-sm px-4 py-2 rounded-full hover:opacity-90"
                >
                  Claim delivery
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="font-semibold mb-3">My active deliveries ({myDeliveries.length})</h2>
          {myDeliveries.length === 0 && (
            <p className="text-neutral-400 text-sm">Nothing in progress.</p>
          )}
          <div className="space-y-3">
            {myDeliveries.map((o) => (
              <div key={o.id} className="border border-neutral-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-neutral-600">{o.deliveryAddress}</p>
                <p className="mt-1 text-sm text-neutral-500">
                  {o.customer?.name} · {o.customer?.phone}
                </p>
                {NEXT_STATUS[o.status] && (
                  <button
                    onClick={() => advance(o)}
                    className="mt-3 bg-black text-white text-sm px-4 py-2 rounded-full hover:bg-neutral-800"
                  >
                    Mark as {STATUS_LABEL[NEXT_STATUS[o.status]]}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {completed.length > 0 && (
          <section>
            <h2 className="font-semibold mb-3">Completed ({completed.length})</h2>
            <div className="space-y-2">
              {completed.map((o) => (
                <div
                  key={o.id}
                  className="text-sm text-neutral-500 border-b border-neutral-100 pb-2 flex justify-between"
                >
                  <span>#{o.id.slice(-6)} — {o.deliveryAddress}</span>
                  <span>MWK {o.totalAmount?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function RiderPage() {
  return (
    <RoleGuard roles={["rider"]}>
      <RiderDashboard />
    </RoleGuard>
  );
}
