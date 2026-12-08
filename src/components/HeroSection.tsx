import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { BAKERY_INFO } from "@/data/bakery";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-cream pt-8 pb-16 sm:pt-12 sm:pb-24">
      {/* Subtle decorative rose glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-rose/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-rose/20 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Copy Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-cream-light px-4 py-1.5 text-xs font-rounded font-medium uppercase tracking-wider text-cocoa shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-cocoa" />
            <span>Homemade Sunday Preorders</span>
          </div>

          <p className="mt-5 font-script text-3xl font-semibold text-cocoa-light sm:text-4xl">
            {BAKERY_INFO.tagline}
          </p>

          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-cocoa sm:text-5xl lg:text-6xl">
            {BAKERY_INFO.name}
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-cocoa/85 sm:text-lg">
            {BAKERY_INFO.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2.5 rounded-full bg-cocoa px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-cream shadow-md transition hover:bg-cocoa-dark active:scale-[0.99]"
            >
              <span>Place Your Preorder</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/#pickup"
              className="inline-flex items-center rounded-full border-2 border-cocoa/25 bg-cream-light px-6 py-3 text-sm font-semibold text-cocoa transition hover:border-cocoa hover:bg-rose/20"
            >
              Sunday Pickup Info
            </Link>
          </div>
        </div>

        {/* Visual Column */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-lg">
            <div className="overflow-hidden rounded-[2rem] border-4 border-cream-light bg-rose/25 shadow-xl">
              <img
                src="/images/hero-cookies.jpg"
                alt="Assorted freshly baked cookies from Grace & Cravings"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-4 left-6 rounded-2xl border border-cocoa/10 bg-cream-light px-5 py-3 shadow-lg sm:-left-4">
              <p className="font-script text-xl font-bold text-cocoa">
                Baked fresh every Sunday!
              </p>
              <p className="text-xs font-medium text-cocoa/70">
                Limited weekly batches • Preorder only
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
