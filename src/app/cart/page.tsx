"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { TAX_RATE } from "@/data/bakery";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, totalItems } = useCart();

  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8">
        <p className="font-script text-2xl font-semibold text-cocoa-light">
          Ready for Sunday
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
          Your Cookie Cart ({totalItems})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-cocoa/15 bg-cream-light p-10 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose/30 text-cocoa">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-cocoa">
            Your cart is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cocoa/75">
            Explore our freshly baked cookies and build your Sunday preorder box.
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-7 py-3 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
          >
            <span>Browse Cookie Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex flex-col gap-4 rounded-3xl border border-cocoa/10 bg-cream-light p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                />

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-cocoa">
                        {item.name}
                      </h2>
                      <p className="font-rounded text-xs font-medium text-cocoa/70">
                        {item.variantLabel} • ${item.unitPrice.toFixed(2)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-full p-2 text-cocoa/50 transition hover:bg-rose/25 hover:text-cocoa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-cocoa/15 bg-cream">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        aria-label="Decrease quantity"
                        className="rounded-l-full p-2 text-cocoa hover:bg-rose/25"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-bold text-cocoa">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        aria-label="Increase quantity"
                        className="rounded-r-full p-2 text-cocoa hover:bg-rose/25"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="font-display text-lg font-extrabold text-cocoa">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 font-rounded text-sm font-semibold text-cocoa hover:underline hover:decoration-rose hover:decoration-2 hover:underline-offset-4"
              >
                &larr; Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-sm">
              <h2 className="font-display text-xl font-extrabold text-cocoa">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between text-cocoa/80">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold text-cocoa">
                    ${subtotal.toFixed(2)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-cocoa/80">
                  <dt>Estimated Taxes</dt>
                  <dd className="font-semibold text-cocoa">
                    {TAX_RATE === 0 ? "Included" : `$${tax.toFixed(2)}`}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-cocoa/10 pt-3 text-base font-extrabold text-cocoa">
                  <dt>Total</dt>
                  <dd className="font-display text-xl">${total.toFixed(2)}</dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-cream shadow-sm transition hover:bg-cocoa-dark"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-3 text-center text-xs text-cocoa/65">
                You&apos;ll select your Sunday pickup time on the next step.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
