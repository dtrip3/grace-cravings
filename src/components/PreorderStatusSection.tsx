import React from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, Clock } from "lucide-react";
import { PREORDER_CONFIG } from "@/data/bakery";
import { PreorderWindowConfig } from "@/types/store";

interface PreorderStatusSectionProps {
  config?: PreorderWindowConfig;
}

export function PreorderStatusSection({
  config = PREORDER_CONFIG,
}: PreorderStatusSectionProps) {
  const { state, opensAtLabel, closesAtLabel, nextOpeningLabel } = config;

  if (state === "upcoming") {
    return (
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose/40 text-cocoa">
                <CalendarClock className="h-6 w-6" />
              </div>
              <div>
                <span className="font-rounded text-xs font-semibold uppercase tracking-wider text-cocoa/70">
                  Upcoming Window
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-cocoa">
                  Something Sweet Is Coming!
                </h2>
                <p className="mt-1 max-w-xl text-sm text-cocoa/80">
                  Our next preorder window hasn&apos;t opened just yet. Stay tuned
                  for something delicious!
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-cream px-5 py-3.5 text-left md:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                Preorders Open
              </p>
              <p className="font-display text-base font-bold text-cocoa">
                {opensAtLabel}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (state === "closed") {
    return (
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cocoa/10 text-cocoa">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <span className="font-rounded text-xs font-semibold uppercase tracking-wider text-cocoa/70">
                  Window Closed
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-cocoa">
                  We&apos;ve Closed Our Preorders!
                </h2>
                <p className="mt-1 max-w-xl text-sm text-cocoa/80">
                  Thank you for all the love! Our preorder window has closed. Keep
                  an eye out for our next opening!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="rounded-2xl bg-cream px-5 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                  Next Opening
                </p>
                <p className="font-display text-sm font-bold text-cocoa">
                  {nextOpeningLabel}
                </p>
              </div>
              <Link
                href="/"
                className="rounded-full border border-cocoa/20 bg-cream px-5 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-rose/25"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // State B: Preorders Open
  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-rose bg-rose/35 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cocoa text-cream">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-light px-3 py-0.5 font-rounded text-xs font-semibold uppercase tracking-wider text-cocoa">
                Live Now
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-cocoa sm:text-3xl">
                Preorders Are Open!
              </h2>
              <p className="mt-1 max-w-xl text-sm text-cocoa/85 sm:text-base">
                Your favorite cookies are waiting! Place your order before our
                preorder window closes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl bg-cream-light px-5 py-3 shadow-xs">
              <p className="text-xs font-medium uppercase tracking-wide text-cocoa/65">
                Closes
              </p>
              <p className="font-display text-sm font-bold text-cocoa">
                {closesAtLabel}
              </p>
            </div>
            <Link
              href="/menu"
              className="inline-flex items-center rounded-full bg-cocoa px-6 py-3 text-sm font-bold text-cream shadow-sm transition hover:bg-cocoa-dark"
            >
              Order Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
