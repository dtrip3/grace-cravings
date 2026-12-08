import React from "react";
import {
  Award,
  BarChart3,
  DollarSign,
  Repeat,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { getAnalyticsSummary } from "@/lib/store-repository";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const analytics = await getAnalyticsSummary();
  const maxProductRev = Math.max(
    1,
    ...analytics.productBreakdown.map((p) => p.revenue)
  );

  const summaryCards = [
    {
      label: "Total Preorder Sales",
      value: `$${analytics.totalSales.toFixed(2)}`,
      sub: "Paid orders only",
      icon: DollarSign,
    },
    {
      label: "Paid Orders",
      value: String(analytics.paidOrderCount),
      sub: `${analytics.uniqueCustomers} unique customer${
        analytics.uniqueCustomers === 1 ? "" : "s"
      }`,
      icon: ShoppingBag,
    },
    {
      label: "Average Order Value",
      value: `$${analytics.averageOrderValue.toFixed(2)}`,
      sub: "Per paid order",
      icon: BarChart3,
    },
    {
      label: "Repeat Customers",
      value: String(analytics.repeatCustomers),
      sub:
        analytics.uniqueCustomers > 0
          ? `${Math.round(
              (analytics.repeatCustomers / analytics.uniqueCustomers) * 100
            )}% repeat rate`
          : "No repeat data yet",
      icon: Repeat,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-script text-2xl font-semibold text-cocoa-light">
          Paid Order Insights
        </p>
        <h1 className="font-display text-3xl font-extrabold text-cocoa">
          Sales &amp; Analytics
        </h1>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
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

      {/* Most / Least Popular */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cocoa/65">
            <TrendingUp className="h-4 w-4 text-cocoa" />
            <span>Most Popular Cookie</span>
          </div>
          {analytics.mostPopularCookie ? (
            <div className="mt-3 flex items-baseline justify-between">
              <p className="font-display text-xl font-extrabold text-cocoa">
                {analytics.mostPopularCookie.name}
              </p>
              <p className="font-rounded text-sm font-semibold text-cocoa/80">
                {analytics.mostPopularCookie.quantity} sold ($
                {analytics.mostPopularCookie.revenue.toFixed(2)})
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-cocoa/70">No sales yet.</p>
          )}
        </div>

        <div className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cocoa/65">
            <TrendingDown className="h-4 w-4 text-cocoa" />
            <span>Least Popular Cookie</span>
          </div>
          {analytics.leastPopularCookie ? (
            <div className="mt-3 flex items-baseline justify-between">
              <p className="font-display text-xl font-extrabold text-cocoa">
                {analytics.leastPopularCookie.name}
              </p>
              <p className="font-rounded text-sm font-semibold text-cocoa/80">
                {analytics.leastPopularCookie.quantity} sold ($
                {analytics.leastPopularCookie.revenue.toFixed(2)})
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-cocoa/70">No sales yet.</p>
          )}
        </div>
      </div>

      {/* Product Breakdown */}
      <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-cocoa" />
          <h2 className="font-display text-xl font-extrabold text-cocoa">
            Quantity Sold &amp; Revenue per Cookie
          </h2>
        </div>

        <div className="mt-5 space-y-4">
          {analytics.productBreakdown.map((item) => {
            const pct = Math.max(4, Math.round((item.revenue / maxProductRev) * 100));
            return (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-cocoa">{item.name}</span>
                  <span className="text-cocoa/80">
                    <strong>{item.quantity}</strong> sold •{" "}
                    <strong>${item.revenue.toFixed(2)}</strong>
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-rose"
                    style={{ width: `${item.revenue > 0 ? pct : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly & Monthly Comparisons */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
          <h2 className="font-display text-lg font-extrabold text-cocoa">
            Sales by Preorder Window (Weekly)
          </h2>
          {analytics.weeklySales.length === 0 ? (
            <p className="mt-3 text-xs text-cocoa/70">No paid orders yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {analytics.weeklySales.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-cocoa">{row.label}</p>
                    <p className="text-xs text-cocoa/70">
                      {row.orders} order{row.orders === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="font-display font-extrabold text-cocoa">
                    ${row.revenue.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-cocoa/10 bg-cream-light p-6 shadow-xs">
          <h2 className="font-display text-lg font-extrabold text-cocoa">
            Sales by Month
          </h2>
          {analytics.monthlySales.length === 0 ? (
            <p className="mt-3 text-xs text-cocoa/70">No paid orders yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {analytics.monthlySales.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-cocoa">{row.label}</p>
                    <p className="text-xs text-cocoa/70">
                      {row.orders} order{row.orders === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="font-display font-extrabold text-cocoa">
                    ${row.revenue.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
