"use client";

import React, { useMemo, useState } from "react";
import { PreorderWindowConfig, Product } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";
import { PreorderStatusSection } from "@/components/PreorderStatusSection";

type CategoryFilter = "All" | "Classic" | "Specialty" | "Seasonal";

const CATEGORIES: CategoryFilter[] = ["All", "Classic", "Specialty", "Seasonal"];

export function MenuClient({
  products,
  preorderConfig,
}: {
  products: Product[];
  preorderConfig: PreorderWindowConfig;
}) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");

  const filteredProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => a.sortOrder - b.sortOrder);
    if (selectedCategory === "All") return sorted;
    return sorted.filter((product) => product.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="pb-20">
      {/* Header */}
      <section className="border-b border-cocoa/10 bg-cream-light/70 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <p className="font-script text-3xl font-semibold text-cocoa-light">
            Handmade with love
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-cocoa sm:text-5xl">
            Our Cookie Menu
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-cocoa/80 sm:text-base">
            Choose individual cookies or save with a Box of 4. All preorders are
            baked fresh for Sunday pickup.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 font-rounded text-sm font-semibold transition ${
                    active
                      ? "bg-cocoa text-cream shadow-sm"
                      : "border border-cocoa/15 bg-cream text-cocoa hover:bg-rose/25"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preorder Status Banner */}
      <div className="mt-4">
        <PreorderStatusSection config={preorderConfig} />
      </div>

      {/* Product Grid */}
      <section className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} showVariants />
          ))}
        </div>
      </section>
    </div>
  );
}
