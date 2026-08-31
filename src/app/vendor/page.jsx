"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import RoleGuard from "@/components/RoleGuard";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { STATUS_LABEL, STATUS_COLOR } from "@/lib/constants";

const EMPTY_FORM = { name: "", description: "", category: "", price: "", image: "" };

function VendorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = () => api.get(`/products?vendor=${user.id}`).then(setProducts);
  const loadOrders = () => api.get("/orders").then(setOrders);

  useEffect(() => {
    loadProducts();
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productIds = new Set(products.map((p) => p.id));
  const myOrders = orders.filter((o) =>
    (o.items || []).some((i) => productIds.has(i.product))
  );

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      resetForm();
      loadProducts();
    } catch (err) {
      setError(err.data?.message || "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const editProduct = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      description: p.description || "",
      category: p.category || "",
      price: p.price ?? "",
      image: p.image || "",
    });
    setTab("products");
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.del(`/products/${id}`);
    if (editingId === id) resetForm();
    loadProducts();
  };

  const acceptOrder = async (id) => {
    await api.patch(`/orders/${id}/status`, { status: "accepted" });
    loadOrders();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-1">Vendor dashboard</h1>
        <p className="text-neutral-500 mb-6">{user.name}</p>

        <div className="flex gap-6 border-b border-neutral-200 mb-6">
          <button
            onClick={() => setTab("products")}
            className={`pb-3 text-sm font-medium ${
              tab === "products" ? "border-b-2 border-black" : "text-neutral-400"
            }`}
          >
            My products ({products.length})
          </button>
          <button
            onClick={() => setTab("orders")}
            className={`pb-3 text-sm font-medium ${
              tab === "orders" ? "border-b-2 border-black" : "text-neutral-400"
            }`}
          >
            Incoming orders ({myOrders.length})
          </button>
        </div>

        {tab === "products" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={submitProduct} className="space-y-3">
              <h2 className="font-semibold">{editingId ? "Edit product" : "Add a product"}</h2>
              <input
                placeholder="Name"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={form.name}
                onChange={update("name")}
                required
              />
              <textarea
                placeholder="Description"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={form.description}
                onChange={update("description")}
              />
              <input
                placeholder="Category (e.g. Food, Drinks, Parcel)"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={form.category}
                onChange={update("category")}
              />
              <input
                type="number"
                min="0"
                placeholder="Price (MWK)"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={form.price}
                onChange={update("price")}
                required
              />
              <input
                placeholder="Image URL (optional)"
                className="border border-neutral-300 rounded-lg p-3 w-full"
                value={form.image}
                onChange={update("image")}
              />
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button
                  disabled={saving}
                  className="bg-black text-white px-5 py-2.5 rounded-lg font-medium hover:bg-neutral-800 disabled:opacity-50"
                >
                  {saving ? "Saving…" : editingId ? "Update product" : "Add product"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm text-neutral-500 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3">
              <h2 className="font-semibold">Your listings</h2>
              {products.length === 0 && (
                <p className="text-neutral-400 text-sm">No products yet — add one.</p>
              )}
              {products.map((p) => (
                <div
                  key={p.id}
                  className="border border-neutral-200 rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-neutral-500">MWK {p.price?.toLocaleString()}</p>
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => editProduct(p)} className="text-blue-600 hover:underline">
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            {myOrders.length === 0 && (
              <p className="text-neutral-400 text-sm">No orders containing your products yet.</p>
            )}
            {myOrders.map((o) => (
              <div key={o.id} className="border border-neutral-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400">#{o.id.slice(-6)}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status] || o.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-neutral-600">{o.deliveryAddress}</p>
                <p className="mt-1 text-sm text-neutral-500">
                  {(o.items || [])
                    .filter((i) => productIds.has(i.product))
                    .map((i) => `${i.qty}× ${i.name}`)
                    .join(", ")}
                </p>
                <p className="mt-1 font-bold">MWK {o.totalAmount?.toLocaleString()}</p>
                {o.status === "pending" && (
                  <button
                    onClick={() => acceptOrder(o.id)}
                    className="mt-3 bg-black text-white text-sm px-4 py-2 rounded-full hover:bg-neutral-800"
                  >
                    Accept order
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function VendorPage() {
  return (
    <RoleGuard roles={["vendor"]}>
      <VendorDashboard />
    </RoleGuard>
  );
}
