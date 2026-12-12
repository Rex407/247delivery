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
  const [supportTickets, setSupportTickets] = useState([]);
  const [ticketReplies, setTicketReplies] = useState({});
  const [supportError, setSupportError] = useState("");
  const [supportNotice, setSupportNotice] = useState("");

  const load = () =>
    api.get("/orders").then(setOrders).catch(() => {});
  const loadSupport = () =>
    api
      .get("/support")
      .then(setSupportTickets)
      .catch(() => setSupportError("Could not load admin messages."));

  useEffect(() => {
    load();
    loadSupport();
    const interval = setInterval(() => {
      load();
      loadSupport();
    }, 8000);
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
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

        <section className="mb-10" aria-labelledby="rider-support-heading">
          <h2 id="rider-support-heading" className="mb-3 font-semibold">
            Admin messages ({supportTickets.length})
          </h2>
          {supportError && (
            <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {supportError}
            </p>
          )}
          {supportNotice && (
            <p role="status" className="mb-3 rounded-xl bg-green-50 p-3 text-sm text-green-800">
              {supportNotice}
            </p>
          )}
          {supportTickets.length === 0 ? (
            <p className="rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-500">
              No admin messages for your assigned deliveries.
            </p>
          ) : (
            <div className="space-y-4">
              {supportTickets.map((ticket) => (
                <article key={ticket.id} className="rounded-2xl border border-orange-200 bg-orange-50/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{ticket.subject}</h3>
                      {ticket.order && (
                        <p className="mt-1 text-xs text-neutral-500">
                          Order #{ticket.order.id.slice(-6)} · {ticket.customer?.name || "Customer"}
                        </p>
                      )}
                    </div>
                    <span className="text-xs capitalize text-neutral-500">
                      {ticket.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {ticket.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`rounded-xl p-3 text-sm ${
                          message.senderRole === "rider"
                            ? "ml-8 bg-brand text-white"
                            : "mr-8 bg-white text-neutral-800"
                        }`}
                      >
                        <p className="mb-1 text-xs font-semibold opacity-75">
                          {message.senderRole === "rider"
                            ? "You"
                            : message.senderRole === "admin"
                              ? "247Delivery"
                              : ticket.customer?.name || "Customer"}
                        </p>
                        <p className="whitespace-pre-wrap">{message.body}</p>
                      </div>
                    ))}
                  </div>
                  {ticket.status !== "closed" ? (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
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
                        aria-label={`Reply to ${ticket.subject}`}
                        placeholder="Write a reply"
                        className="min-h-11 min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white p-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => replyToTicket(ticket.id)}
                        disabled={!(ticketReplies[ticket.id] || "").trim()}
                        className="min-h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        Reply
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-neutral-500">This conversation is closed.</p>
                  )}
                </article>
              ))}
            </div>
          )}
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
