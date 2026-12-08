import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Product } from "@/types/store";
import { INITIAL_PRODUCTS } from "@/data/bakery";
import { ProductCard } from "./ProductCard";

export function FeaturedCookiesSection({
  products = INITIAL_PRODUCTS,
}: {
  products?: Product[];
}) {
  const featured = products
    .filter((p) => p.featured)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-script text-2xl font-semibold text-cocoa-light">
            Fresh from the oven
          </p>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
            This Week&apos;s Cookie Menu
          </h2>
        </div>

        <Link
          href="/menu"
          className="inline-flex items-center gap-2 font-rounded text-sm font-semibold text-cocoa hover:underline hover:decoration-rose hover:decoration-2 hover:underline-offset-4"
        >
          <span>View full menu &amp; boxes</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} showVariants />
        ))}
      </div>
    </section>
  );
}
