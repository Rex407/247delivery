"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import RoleGuard from "@/components/RoleGuard";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { STATUS_LABEL, STATUS_COLOR, STATUS_FLOW } from "@/lib/constants";

function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("orders");
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const loadAll = () =>
    Promise.all([api.get("/users"), api.get("/orders"), api.get("/products")]).then(
      ([nextUsers, nextOrders, nextProducts]) => {
        setUsers(nextUsers);
        setOrders(nextOrders);
        setProducts(nextProducts);
      }
    );

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const riders = users.filter((u) => u.role === "rider");

  const setOrderStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    loadAll();
  };

  const assignRider = async (id, riderId) => {
    if (!riderId) return;
    await api.patch(`/orders/${id}/status`, { riderId });
    loadAll();
  };

  const setUserRole = async (id, role) => {
    await api.patch(`/users/${id}`, { role });
    loadAll();
  };

  const removeUser = async (id) => {
    if (!confirm("Remove this user?")) return;
    await api.del(`/users/${id}`);
    loadAll();
  };

  const removeProduct = async (id) => {
    if (!confirm("Remove this product?")) return;
    await api.del(`/products/${id}`);
    loadAll();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-1">Admin dashboard</h1>
        <p className="text-neutral-500 mb-6">{user.name}</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="border border-neutral-200 rounded-xl p-4">
            <p className="text-2xl font-bold">{users.length}</p>
            <p className="text-sm text-neutral-500">Users</p>
          </div>
          <div className="border border-neutral-200 rounded-xl p-4">
            <p className="text-2xl font-bold">{products.length}</p>
            <p className="text-sm text-neutral-500">Products</p>
          </div>
          <div className="border border-neutral-200 rounded-xl p-4">
            <p className="text-2xl font-bold">{orders.length}</p>
            <p className="text-sm text-neutral-500">Orders</p>
          </div>
        </div>

        <div className="flex gap-6 border-b border-neutral-200 mb-6">
          {["orders", "users", "products"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-sm font-medium capitalize ${
                tab === t ? "border-b-2 border-black" : "text-neutral-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "orders" && (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="border border-neutral-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-neutral-600">{o.deliveryAddress}</p>
                <p className="text-sm text-neutral-500">
                  Customer: {o.customer?.name} · Rider: {o.rider?.name || "unassigned"}
                </p>
                <p className="mt-1 font-bold">MWK {o.totalAmount?.toLocaleString()}</p>

                <div className="flex flex-wrap gap-3 mt-3 items-center">
                  <select
                    value={o.status}
                    onChange={(e) => setOrderStatus(o.id, e.target.value)}
                    className="border border-neutral-300 rounded-lg p-2 text-sm"
                  >
                    {[...STATUS_FLOW, "cancelled"].map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>

                  {!o.riderId && (
                    <select
                      defaultValue=""
                      onChange={(e) => assignRider(o.id, e.target.value)}
                      className="border border-neutral-300 rounded-lg p-2 text-sm"
                    >
                      <option value="" disabled>
                        Assign rider…
                      </option>
                      {riders.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "users" && (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.id}
                className="border border-neutral-200 rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-sm text-neutral-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={u.role}
                    onChange={(e) => setUserRole(u.id, e.target.value)}
                    disabled={u.id === user.id}
                    className="border border-neutral-300 rounded-lg p-2 text-sm disabled:opacity-50"
                  >
                    {["customer", "vendor", "rider", "admin"].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeUser(u.id)}
                    disabled={u.id === user.id}
                    className="text-sm text-red-500 hover:underline disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="border border-neutral-200 rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-neutral-500">
                    MWK {p.price?.toLocaleString()} · {p.vendor?.name || "no vendor"}
                  </p>
                </div>
                <button
                  onClick={() => removeProduct(p.id)}
                  className="text-sm text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGuard roles={["admin"]}>
      <AdminDashboard />
    </RoleGuard>
  );
}
