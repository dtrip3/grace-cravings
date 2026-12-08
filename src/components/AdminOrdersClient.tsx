"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { OrderRecord, OrderStatus } from "@/types/store";

const ALL_STATUSES: OrderStatus[] = [
  "Pending Payment",
  "Paid",
  "Preparing",
  "Ready for Pickup",
  "Picked Up",
  "Cancelled",
  "Refunded",
];

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: OrderRecord[];
}) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [timeFilter, setTimeFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const uniqueTimes = useMemo(
    () => Array.from(new Set(orders.map((o) => o.pickupTime))),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (timeFilter !== "All" && order.pickupTime !== timeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const fullName =
          `${order.customerFirstName} ${order.customerLastName}`.toLowerCase();
        if (
          !fullName.includes(q) &&
          !order.customerEmail.toLowerCase().includes(q) &&
          !order.orderNumber.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [orders, statusFilter, timeFilter, search]);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? data.order : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRefund = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/orders/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: id }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? data.order : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-script text-2xl font-semibold text-cocoa-light">
          Preorder Fulfillment
        </p>
        <h1 className="font-display text-3xl font-extrabold text-cocoa">
          Orders ({filteredOrders.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-3xl border border-cocoa/10 bg-cream-light p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-cocoa/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, email..."
            className="w-full rounded-xl border border-cocoa/20 bg-cream py-2 pr-3 pl-9 text-sm text-cocoa placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2 text-sm font-medium text-cocoa focus:border-cocoa focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={timeFilter}
          onChange={(e) => setTimeFilter(e.target.value)}
          aria-label="Filter by pickup time"
          className="rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2 text-sm font-medium text-cocoa focus:border-cocoa focus:outline-none"
        >
          <option value="All">All Pickup Times</option>
          {uniqueTimes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-cocoa/10 bg-cream-light p-8 text-center text-sm text-cocoa/70">
            No matching orders found.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-cocoa/10 bg-cream-light p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-lg font-extrabold text-cocoa">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full bg-rose/35 px-3 py-0.5 font-rounded text-xs font-semibold text-cocoa">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-cocoa">
                    {order.customerFirstName} {order.customerLastName} •{" "}
                    <span className="font-normal text-cocoa/75">
                      {order.customerEmail} • {order.customerPhone}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa/70">
                    Pickup: {order.pickupDateLabel} at{" "}
                    <strong>{order.pickupTime}</strong>
                  </p>
                  {order.specialInstructions && (
                    <p className="mt-2 rounded-xl bg-cream px-3 py-1.5 text-xs text-cocoa/85">
                      <strong>Note:</strong> {order.specialInstructions}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="font-display text-xl font-extrabold text-cocoa">
                    ${order.total.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Update status for ${order.orderNumber}`}
                      className="rounded-xl border border-cocoa/20 bg-cream px-3 py-1.5 text-xs font-bold text-cocoa focus:border-cocoa focus:outline-none"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {order.paymentStatus === "paid" && (
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => handleRefund(order.id)}
                        className="rounded-xl border border-cocoa/25 bg-rose/35 px-3 py-1.5 text-xs font-bold text-cocoa transition hover:bg-rose/60 disabled:opacity-50"
                      >
                        Issue Refund
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5 border-t border-cocoa/10 pt-3 text-xs text-cocoa/85">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>
                      {item.quantity}&times; {item.productName} ({item.variantLabel})
                    </span>
                    <span className="font-semibold">
                      ${item.lineTotal.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
