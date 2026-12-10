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
  const [supportTickets, setSupportTickets] = useState([]);
  const [ticketReplies, setTicketReplies] = useState({});
  const [supportLoading, setSupportLoading] = useState(true);
  const [supportError, setSupportError] = useState("");
  const [supportNotice, setSupportNotice] = useState("");

  const loadAll = () =>
    Promise.all([api.get("/users"), api.get("/orders"), api.get("/products")]).then(
      ([nextUsers, nextOrders, nextProducts]) => {
        setUsers(nextUsers);
        setOrders(nextOrders);
        setProducts(nextProducts);
      }
    );

  const loadSupport = async () => {
    setSupportLoading(true);
    try {
      setSupportTickets(await api.get("/support"));
      setSupportError("");
    } catch (error) {
      setSupportError(error.data?.message || "Could not load support requests.");
    } finally {
      setSupportLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    loadSupport();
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

  const askCustomerAboutReceipt = async (order) => {
    setSupportError("");
    setSupportNotice("");
    try {
      await api.post("/support", {
        customerId: order.customerId,
        orderId: order.id,
        subject: "Delivery confirmation",
        message: `Hello ${order.customer?.name || "there"}, did you receive your parcel for order #${order.id.slice(-6)}? Please reply here and let us know.`,
      });
      setSupportNotice(`Asked ${order.customer?.name || "the customer"} to confirm delivery.`);
      await loadSupport();
    } catch (error) {
      setSupportError(error.data?.message || "Could not send the delivery check-in.");
    }
  };

  const replyToTicket = async (ticketId) => {
    const message = (ticketReplies[ticketId] || "").trim();
    if (!message) return;

    setSupportError("");
    setSupportNotice("");
    try {
      await api.post(`/support/${ticketId}/messages`, { message });
      setTicketReplies((previous) => ({ ...previous, [ticketId]: "" }));
      setSupportNotice("Reply sent.");
      await loadSupport();
    } catch (error) {
      setSupportError(error.data?.message || "Could not send your reply.");
    }
  };

  const setTicketStatus = async (ticketId, status) => {
    setSupportError("");
    setSupportNotice("");
    try {
      await api.patch(`/support/${ticketId}`, { status });
      setSupportNotice(status === "closed" ? "Support request closed." : "Support request reopened.");
      await loadSupport();
    } catch (error) {
      setSupportError(error.data?.message || "Could not update the support request.");
    }
  };

  const ticketForOrder = (orderId) =>
    supportTickets.find(
      (ticket) => ticket.order?.id === orderId && ticket.subject === "Delivery confirmation"
    );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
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

        <div className="mb-6 flex gap-5 overflow-x-auto border-b border-neutral-200 sm:gap-6">
          {["orders", "users", "products", "support"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 pb-3 text-sm font-medium capitalize ${
                tab === t ? "border-b-2 border-black" : "text-neutral-400"
              }`}
            >
              {t === "support" ? `Support (${supportTickets.length})` : t}
            </button>
          ))}
        </div>

        {tab === "orders" && (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-neutral-200 p-4">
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
                  {o.status === "delivered" &&
                    (ticketForOrder(o.id) ? (
                      <button
                        type="button"
                        onClick={() => setTab("support")}
                        className="min-h-11 rounded-lg border border-brand px-3 text-sm font-medium text-brand"
                      >
                        View delivery reply
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => askCustomerAboutReceipt(o)}
                        className="min-h-11 rounded-lg bg-brand px-3 text-sm font-semibold text-white hover:opacity-90"
                      >
                        Ask customer if received
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "support" && (
          <section aria-label="Customer support requests">
            {supportNotice && (
              <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {supportNotice}
              </p>
            )}
            {supportError && (
              <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {supportError}
              </p>
            )}
            {supportLoading ? (
              <div className="space-y-3" aria-label="Loading support requests">
                {[1, 2].map((item) => (
                  <div key={item} className="h-36 animate-pulse rounded-xl bg-neutral-100" />
                ))}
              </div>
            ) : supportTickets.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500">
                No customer support requests yet.
              </p>
            ) : (
              <div className="space-y-4">
                {supportTickets.map((ticket) => (
                  <article key={ticket.id} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold">{ticket.subject}</h2>
                        <p className="mt-1 text-sm text-neutral-500">
                          {ticket.customer.name} · {ticket.customer.email}
                        </p>
                        {ticket.order && (
                          <p className="mt-1 text-xs text-neutral-500">
                            Order #{ticket.order.id.slice(-6)} · {STATUS_LABEL[ticket.order.status] || ticket.order.status}
                          </p>
                        )}
                      </div>
                      <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium capitalize text-neutral-700">
                        {ticket.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {ticket.messages.map((message) => (
                        <div
                          key={message.id}
                          className={`max-w-2xl rounded-xl p-3 ${
                            message.senderRole === "admin"
                              ? "ml-auto bg-orange-50"
                              : "bg-neutral-100"
                          }`}
                        >
                          <p className="mb-1 text-xs font-semibold capitalize text-neutral-500">
                            {message.senderRole === "admin" ? "You" : ticket.customer.name}
                          </p>
                          <p className="whitespace-pre-wrap text-sm text-neutral-800">{message.body}</p>
                          <time className="mt-1 block text-right text-[11px] text-neutral-400">
                            {new Date(message.createdAt).toLocaleString()}
                          </time>
                        </div>
                      ))}
                    </div>

                    {ticket.status !== "closed" && (
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <textarea
                          value={ticketReplies[ticket.id] || ""}
                          onChange={(event) =>
                            setTicketReplies((previous) => ({
                              ...previous,
                              [ticket.id]: event.target.value,
                            }))
                          }
                          maxLength={2000}
                          rows={2}
                          aria-label={`Reply to ${ticket.customer.name}`}
                          placeholder="Write a reply to the customer"
                          className="min-w-0 flex-1 rounded-lg border border-neutral-300 p-3 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => replyToTicket(ticket.id)}
                          disabled={!(ticketReplies[ticket.id] || "").trim()}
                          className="min-h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Send reply
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setTicketStatus(ticket.id, ticket.status === "closed" ? "open" : "closed")}
                      className="mt-3 min-h-11 text-sm font-medium text-neutral-500 underline"
                    >
                      {ticket.status === "closed" ? "Reopen request" : "Close request"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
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
