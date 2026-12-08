"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Hash, Mail } from "lucide-react";
import { OrderConfirmationData } from "@/types/store";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderQuery = searchParams.get("order");
  const [order, setOrder] = useState<OrderConfirmationData | null>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("grace-cravings-last-order");
      if (saved) {
        setOrder(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }

    if (orderQuery) {
      fetch(`/api/orders/lookup?order=${encodeURIComponent(orderQuery)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.confirmation) {
            setOrder(data.confirmation);
          }
        })
        .catch(() => {
          // Keep sessionStorage fallback
        });
    }
  }, [orderQuery]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="rounded-[2rem] border border-cocoa/15 bg-cream-light p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose/40 text-cocoa">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <p className="mt-4 font-script text-2xl font-semibold text-cocoa-light">
          Thank you for choosing Grace &amp; Cravings!
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
          Your Order Is Confirmed!
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cocoa/80 sm:text-base">
          Your preorder has officially been received, and we can&apos;t wait for
          you to enjoy your cookies.
        </p>

        {/* Pickup Details */}
        <div className="mt-8 rounded-3xl border border-cocoa/10 bg-cream p-6 text-left">
          <h2 className="font-display text-lg font-extrabold text-cocoa">
            Pickup Details
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                  Pickup Day
                </p>
                <p className="font-display text-sm font-bold text-cocoa">
                  {order?.pickupDateLabel ?? "Sunday"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                  Pickup Time
                </p>
                <p className="font-display text-sm font-bold text-cocoa">
                  {order?.pickupTime ?? "Selected Time"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Hash className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                  Order Number
                </p>
                <p className="font-display text-sm font-bold text-cocoa">
                  {order?.orderNumber ?? orderQuery ?? "GC-PENDING"}
                </p>
              </div>
            </div>
          </div>

          {order && order.items.length > 0 && (
            <div className="mt-6 border-t border-cocoa/10 pt-4">
              <ul className="space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between text-cocoa/85"
                  >
                    <span>
                      {item.quantity}&times; {item.name} ({item.variantLabel})
                    </span>
                    <span className="font-semibold text-cocoa">
                      ${item.lineTotal.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-cocoa/10 pt-3 font-display text-base font-extrabold text-cocoa">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        <p className="mt-6 inline-flex items-center gap-2 text-xs text-cocoa/75 sm:text-sm">
          <Mail className="h-4 w-4 text-cocoa" />
          <span>
            You&apos;ll receive an email with your order details
            {order?.email ? ` at ${order.email}` : ""}.
          </span>
        </p>

        <p className="mt-4 font-script text-2xl font-bold text-cocoa">
          Thank you for supporting our little bakery!
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-cocoa px-6 py-3 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
          >
            Return to Home
          </Link>
          <Link
            href="/menu"
            className="rounded-full border border-cocoa/20 bg-cream px-6 py-3 text-sm font-semibold text-cocoa transition hover:bg-rose/25"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-cocoa/70">
          Loading your confirmation...
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
