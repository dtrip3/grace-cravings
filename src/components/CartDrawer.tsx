"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalItems,
    subtotal,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-cocoa/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-cream-light shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cocoa/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-cocoa" />
            <h2 className="font-display text-lg font-bold text-cocoa">
              Your Cookie Box ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-2 text-cocoa/70 transition hover:bg-rose/25 hover:text-cocoa"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose/30 text-cocoa">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-lg font-bold text-cocoa">
                Your cookie box is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-cocoa/70">
                Browse our freshly baked Sunday preorder menu to add your favorites.
              </p>
              <Link
                href="/menu"
                onClick={closeCart}
                className="mt-5 inline-flex items-center rounded-full bg-cocoa px-6 py-2.5 text-sm font-semibold text-cream transition hover:bg-cocoa-dark"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-4 rounded-2xl border border-cocoa/10 bg-cream p-3.5 shadow-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-bold text-cocoa">
                          {item.name}
                        </h3>
                        <p className="font-rounded text-xs text-cocoa/70">
                          {item.variantLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.variantId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-cocoa/50 transition hover:text-cocoa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-cocoa/15 bg-cream-light">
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
                          className="p-1.5 text-cocoa hover:bg-rose/25 rounded-l-full"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-cocoa">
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
                          className="p-1.5 text-cocoa hover:bg-rose/25 rounded-r-full"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-display text-sm font-bold text-cocoa">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-cocoa/10 bg-cream px-6 py-5">
            <div className="flex items-center justify-between text-sm text-cocoa/80">
              <span>Subtotal</span>
              <span className="font-display text-lg font-extrabold text-cocoa">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-xs text-cocoa/65">
              Select your Sunday pickup time at checkout.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="inline-flex w-full items-center justify-center rounded-full bg-cocoa px-5 py-3 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                className="inline-flex w-full items-center justify-center rounded-full border border-cocoa/20 bg-cream-light px-5 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-rose/20"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
