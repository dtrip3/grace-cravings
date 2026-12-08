import React from "react";
import Link from "next/link";
import {
  CalendarClock,
  Cookie,
  DollarSign,
  Package,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { getDashboardSummary } from "@/lib/store-repository";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { metrics, recentOrders, topProducts, preorderConfig, pickupSlots } =
    await getDashboardSummary();

  const cards = [
    {
      label: "Total Revenue",
      value: `$${metrics.totalRevenue.toFixed(2)}`,
      sub: "From paid orders",
      icon: DollarSign,
    },
    {
      label: "Total Orders",
      value: String(metrics.totalOrders),
      sub: "Completed preorders",
      icon: ShoppingBag,
    },
    {
      label: "Pending Orders",
      value: String(metrics.pendingOrders),
      sub: "Awaiting preparation",
      icon: Package,
    },
    {
      label: "Upcoming Pickups",
      value: String(metrics.upcomingPickups),
      sub: "Scheduled for Sunday",
      icon: Truck,
    },
    {
      label: "Active Products",
      value: String(metrics.activeProducts),
      sub: "Available cookies",
      icon: Cookie,
    },
    {
      label: "Preorder Status",
      value: metrics.preorderStatus.toUpperCase(),
      sub: `Closes ${preorderConfig.closesAtLabel}`,
      icon: CalendarClock,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-script text-2xl font-semibold text-cocoa-light">
            Bakery Overview
          </p>
          <h1 className="font-display text-3xl font-extrabold text-cocoa">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex gap-2.5">
          <Link
            href="/admin/orders"
            className="rounded-full bg-cocoa px-5 py-2 text-xs font-bold text-cream transition hover:bg-cocoa-dark"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products"
            className="rounded-full border border-cocoa/20 bg-cream-light px-5 py-2 text-xs font-bold text-cocoa transition hover:bg-rose/25"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {/* 6 Overview Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-cocoa/10 bg-cream-light p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-cocoa/65">
                  {card.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose/35 text-cocoa">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-cocoa">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs text-cocoa/70">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-cocoa">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-cocoa hover:underline"
            >
              View all &rarr;
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-cocoa/10 text-xs uppercase text-cocoa/60">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Pickup</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa/10">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3 font-bold text-cocoa">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-3 text-cocoa/85">
                      {order.customerFirstName} {order.customerLastName}
                    </td>
                    <td className="py-3 pr-3 text-xs text-cocoa/75">
                      {order.pickupTime}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-rose/35 px-2.5 py-0.5 font-rounded text-[11px] font-semibold text-cocoa">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-cocoa">
                      ${order.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Top Selling + Upcoming Pickup Schedule */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
            <h2 className="font-display text-lg font-extrabold text-cocoa">
              Top-Selling Cookies
            </h2>
            {topProducts.length === 0 ? (
              <p className="mt-3 text-xs text-cocoa/70">No paid orders yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {topProducts.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between rounded-2xl bg-cream px-4 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-bold text-cocoa">{item.name}</p>
                      <p className="text-xs text-cocoa/70">
                        {item.quantity} unit{item.quantity === 1 ? "" : "s"} sold
                      </p>
                    </div>
                    <span className="font-display font-extrabold text-cocoa">
                      ${item.revenue.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
            <h2 className="font-display text-lg font-extrabold text-cocoa">
              Sunday Pickup Slots
            </h2>
            <ul className="mt-3 space-y-2">
              {pickupSlots.map((slot) => (
                <li
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl bg-cream px-3.5 py-2 text-xs"
                >
                  <span className="font-bold text-cocoa">{slot.time}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-rounded font-semibold ${
                      slot.available
                        ? "bg-rose/40 text-cocoa"
                        : "bg-cocoa/10 text-cocoa/55"
                    }`}
                  >
                    {slot.available ? `${slot.remaining} left` : "Full"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
