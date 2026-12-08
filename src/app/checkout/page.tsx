"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Lock, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  getUpcomingSundays,
  SUNDAY_PICKUP_SLOTS,
  TAX_RATE,
} from "@/data/bakery";
import { PickupSlot } from "@/types/store";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const upcomingSundays = useMemo(() => getUpcomingSundays(3), []);
  const [pickupSlots, setPickupSlots] =
    useState<PickupSlot[]>(SUNDAY_PICKUP_SLOTS);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupDate, setPickupDate] = useState(
    () => upcomingSundays[0]?.value ?? ""
  );
  const [pickupTimeId, setPickupTimeId] = useState(
    () => SUNDAY_PICKUP_SLOTS.find((s) => s.available)?.id ?? ""
  );
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/storefront")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.pickupSlots)) {
          setPickupSlots(data.pickupSlots);
          const firstAvail = data.pickupSlots.find(
            (s: PickupSlot) => s.available
          );
          if (firstAvail) {
            setPickupTimeId((prev) => prev || firstAvail.id);
          }
        }
      })
      .catch(() => {
        // Keep default slots on network error
      });
  }, []);

  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            firstName,
            lastName,
            email,
            phone,
            pickupDate,
            pickupTimeId,
            specialInstructions,
          },
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      window.sessionStorage.setItem(
        "grace-cravings-last-order",
        JSON.stringify(data.confirmation)
      );
      clearCart();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      router.push(
        `/order-confirmation?order=${encodeURIComponent(
          data.confirmation.orderNumber
        )}`
      );
    } catch {
      setError("Network error while submitting your preorder. Please try again.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-cocoa/15 bg-cream-light p-10 shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose/30 text-cocoa">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-cocoa">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-cocoa/75">
            Add some cookies to your box before checking out.
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex items-center rounded-full bg-cocoa px-6 py-3 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
          >
            Browse Cookie Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8">
        <p className="font-script text-2xl font-semibold text-cocoa-light">
          Almost yours
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
          Preorder Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* Left Form */}
        <div className="space-y-8 lg:col-span-7">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-cocoa/30 bg-rose/30 px-4 py-3 text-sm font-semibold text-cocoa"
            >
              {error}
            </div>
          )}

          {/* Customer Info */}
          <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-cocoa">
              1. Customer Information
            </h2>
            <p className="mt-1 text-xs text-cocoa/70">
              We&apos;ll send your pickup address and confirmation to this email.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-xs font-bold uppercase tracking-wide text-cocoa"
                >
                  First Name *
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Grace"
                  className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-xs font-bold uppercase tracking-wide text-cocoa"
                >
                  Last Name *
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Smith"
                  className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wide text-cocoa"
                >
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="grace@example.com"
                  className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-bold uppercase tracking-wide text-cocoa"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Sunday Pickup Selection */}
          <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-cocoa">
              2. Sunday Pickup Selection
            </h2>
            <p className="mt-1 text-xs text-cocoa/70">
              All orders are baked fresh and picked up exclusively on Sundays.
            </p>

            {/* Pickup Date */}
            <div className="mt-5">
              <label
                htmlFor="pickupDate"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-cocoa"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Pickup Date (Sundays) *</span>
              </label>
              <select
                id="pickupDate"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm font-medium text-cocoa focus:border-cocoa focus:outline-none"
              >
                {upcomingSundays.map((sunday) => (
                  <option key={sunday.value} value={sunday.value}>
                    {sunday.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Pickup Time */}
            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-cocoa">
                <Clock className="h-3.5 w-3.5" />
                <span>Pickup Time Window *</span>
              </p>

              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {pickupSlots.map((slot) => {
                  const selected = slot.id === pickupTimeId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setPickupTimeId(slot.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                        !slot.available
                          ? "cursor-not-allowed border-cocoa/10 bg-cream/60 text-cocoa/45"
                          : selected
                          ? "border-cocoa bg-cocoa text-cream shadow-xs"
                          : "border-cocoa/20 bg-cream text-cocoa hover:border-cocoa hover:bg-rose/20"
                      }`}
                    >
                      <span className="font-bold">{slot.time}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-rounded text-[11px] font-semibold ${
                          !slot.available
                            ? "bg-cocoa/10 text-cocoa/50"
                            : selected
                            ? "bg-rose text-cocoa"
                            : "bg-rose/35 text-cocoa"
                        }`}
                      >
                        {slot.available ? "Available" : "Full"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="mt-6">
              <label
                htmlFor="specialInstructions"
                className="block text-xs font-bold uppercase tracking-wide text-cocoa"
              >
                Special Instructions (Optional)
              </label>
              <textarea
                id="specialInstructions"
                rows={3}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Allergies, gift note, or curbside notes..."
                className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-cocoa">
              Your Preorder Summary
            </h2>

            <ul className="mt-5 divide-y divide-cocoa/10">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-bold text-cocoa">{item.name}</p>
                      <p className="font-rounded text-xs text-cocoa/70">
                        {item.variantLabel} &times; {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-display font-bold text-cocoa">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 border-t border-cocoa/10 pt-4 text-sm">
              <div className="flex items-center justify-between text-cocoa/80">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-cocoa">
                  ${subtotal.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-cocoa/80">
                <dt>Applicable Taxes</dt>
                <dd className="font-semibold text-cocoa">
                  {TAX_RATE === 0 ? "Included" : `$${tax.toFixed(2)}`}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-cocoa/10 pt-3 text-base font-extrabold text-cocoa">
                <dt>Final Total</dt>
                <dd className="font-display text-2xl">${total.toFixed(2)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-6 py-4 text-sm font-bold uppercase tracking-wide text-cream shadow-md transition hover:bg-cocoa-dark disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>
                {submitting ? "Confirming Preorder..." : "Place Preorder"}
              </span>
            </button>

            <p className="mt-3 text-center text-xs text-cocoa/65">
              Prices are verified server-side. Stripe Checkout payment will be
              connected in Phase 5.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
