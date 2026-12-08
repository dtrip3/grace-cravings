"use client";

import React, { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  showVariants?: boolean;
}

export function ProductCard({
  product,
  showVariants = false,
}: ProductCardProps) {
  const { addItem } = useCart();
  const variants = product.variants?.length
    ? product.variants
    : [
        {
          id: "single",
          label: "Single Cookie",
          quantity: 1,
          price: product.price,
        },
      ];

  const [selectedVariantId, setSelectedVariantId] = useState(variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        name: product.name,
        variantLabel: selectedVariant.label,
        unitPrice: selectedVariant.price,
        image: product.image,
      },
      quantity
    );
    setQuantity(1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-cocoa/10 bg-cream-light shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      {/* Photo */}
      <div className="relative aspect-square overflow-hidden bg-rose/20">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {/* Badges */}
        {product.badges.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-rose px-3 py-1 font-rounded text-[11px] font-semibold uppercase tracking-wide text-cocoa shadow-xs"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-extrabold leading-snug text-cocoa">
              {product.name}
            </h3>
            {product.subtitle && (
              <p className="font-script text-base font-semibold text-cocoa-light">
                {product.subtitle}
              </p>
            )}
          </div>
          <span className="shrink-0 font-display text-lg font-extrabold text-cocoa">
            ${selectedVariant.price.toFixed(2)}
          </span>
        </div>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-cocoa/80">
          {product.description}
        </p>

        {/* Optional bundle selector */}
        {showVariants && variants.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {variants.map((variant) => {
              const active = variant.id === selectedVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded-full px-3 py-1.5 font-rounded text-xs font-medium transition ${
                    active
                      ? "bg-cocoa text-cream"
                      : "border border-cocoa/20 bg-cream text-cocoa hover:bg-rose/25"
                  }`}
                >
                  {variant.label} • ${variant.price.toFixed(2)}
                </button>
              );
            })}
          </div>
        )}

        {/* Quantity + Add to Cart */}
        <div className="mt-5 flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-full border border-cocoa/20 bg-cream">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label={`Decrease ${product.name} quantity`}
              className="rounded-l-full p-2.5 text-cocoa transition hover:bg-rose/25"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-6 text-center text-xs font-bold text-cocoa">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label={`Increase ${product.name} quantity`}
              className="rounded-r-full p-2.5 text-cocoa transition hover:bg-rose/25"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={product.soldOut}
            onClick={handleAdd}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-cocoa px-4 py-2.5 text-sm font-bold text-cream transition hover:bg-cocoa-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {product.soldOut ? (
              <span>Sold Out</span>
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added!</span>
              </>
            ) : (
              <span>Add to Cart</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
