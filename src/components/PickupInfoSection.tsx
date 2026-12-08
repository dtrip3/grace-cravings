import React from "react";
import { Calendar, Clock, Mail, MapPin } from "lucide-react";
import { PickupSlot } from "@/types/store";
import { BAKERY_INFO, SUNDAY_PICKUP_SLOTS } from "@/data/bakery";

export function PickupInfoSection({
  slots = SUNDAY_PICKUP_SLOTS,
  pickupHours = BAKERY_INFO.pickupHours,
  pickupLocation = BAKERY_INFO.pickupLocation,
}: {
  slots?: PickupSlot[];
  pickupHours?: string;
  pickupLocation?: string;
}) {
  return (
    <section id="pickup" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-[2rem] border border-cocoa/15 bg-cream-light p-8 shadow-sm lg:grid-cols-12 lg:p-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <p className="font-script text-2xl font-semibold text-cocoa-light">
              Sunday Pickup Details
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
              Your Cookies Are Waiting!
            </h2>

            <div className="mt-5 space-y-3 text-sm leading-relaxed text-cocoa/85 sm:text-base">
              <p>
                All orders are prepared fresh and available for pickup on Sundays.
              </p>
              <p>
                When placing your preorder, you&apos;ll be able to select an
                available pickup time that works best for you.
              </p>
              <p className="font-semibold text-cocoa">
                Please make sure to arrive during your selected pickup window!
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl bg-cream p-4">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="font-display text-sm font-bold text-cocoa">
                    Pickup Day &amp; Hours
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa/80">{pickupHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-cream p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="font-display text-sm font-bold text-cocoa">
                    Pickup Location
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa/80">{pickupLocation}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-cocoa/80">
              <Mail className="h-4 w-4 text-cocoa" />
              <span>Questions? Reach out at </span>
              <a
                href={`mailto:${BAKERY_INFO.email}`}
                className="font-semibold text-cocoa underline decoration-rose decoration-2 underline-offset-2"
              >
                {BAKERY_INFO.email}
              </a>
            </div>
          </div>

          {/* Right Time Slots Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cocoa/10 bg-cream p-6">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-cocoa" />
                <h3 className="font-display text-lg font-bold text-cocoa">
                  Sunday Pickup Windows
                </h3>
              </div>
              <p className="mt-1 text-xs text-cocoa/70">
                Sample availability for this Sunday&apos;s batch
              </p>

              <ul className="mt-4 space-y-2.5">
                {slots.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center justify-between rounded-xl bg-cream-light px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-cocoa">{slot.time}</span>
                    {slot.available ? (
                      <span className="rounded-full bg-rose/40 px-3 py-0.5 font-rounded text-xs font-semibold text-cocoa">
                        Available
                      </span>
                    ) : (
                      <span className="rounded-full bg-cocoa/10 px-3 py-0.5 font-rounded text-xs font-semibold text-cocoa/60">
                        Full
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
