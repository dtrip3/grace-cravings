"use client";

import React, { useState } from "react";
import { Edit3, Plus } from "lucide-react";
import { Product, ProductBadge } from "@/types/store";

type AdminProduct = Product & { archived?: boolean };

const BADGE_OPTIONS: ProductBadge[] = [
  "NEW!",
  "BESTSELLER",
  "SEASONAL",
  "FAN FAVORITE",
  "LIMITED EDITION",
  "OG FLAVOR",
  "HOTTEST FLAVOR",
  "HOT NEW FLAVOR",
];

export function AdminProductsClient({
  initialProducts,
}: {
  initialProducts: AdminProduct[];
}) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [saving, setSaving] = useState(false);

  const startNewProduct = () => {
    setEditing({
      id: "",
      slug: "",
      name: "",
      subtitle: "",
      description: "",
      price: 4.5,
      image: "/images/brown-butter-choc-chip.jpg",
      category: "Specialty",
      badges: ["NEW!"],
      featured: true,
      soldOut: false,
      archived: false,
      sortOrder: products.length + 1,
      variants: [
        { id: "single", label: "Single Cookie", quantity: 1, price: 4.5 },
        { id: "box-4", label: "Box of 4", quantity: 4, price: 17.0 },
      ],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      const box4Variant = editing.variants?.find((v) => v.id === "box-4");
      const payload: AdminProduct = {
        ...editing,
        variants: [
          {
            id: "single",
            label: "Single Cookie",
            quantity: 1,
            price: Number(editing.price),
          },
          ...(box4Variant && box4Variant.price > 0
            ? [
                {
                  id: "box-4",
                  label: "Box of 4",
                  quantity: 4,
                  price: Number(box4Variant.price),
                },
              ]
            : []),
        ],
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const saved = data.product as AdminProduct;
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          if (exists) {
            return prev.map((p) => (p.id === saved.id ? saved : p));
          }
          return [...prev, saved];
        });
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleSoldOut = async (product: AdminProduct) => {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...product, soldOut: !product.soldOut }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-script text-2xl font-semibold text-cocoa-light">
            Cookie Catalog
          </p>
          <h1 className="font-display text-3xl font-extrabold text-cocoa">
            Products ({products.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={startNewProduct}
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Add Cookie</span>
        </button>
      </div>

      {/* Edit / Create Modal Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-cocoa/20 bg-cream-light p-6 shadow-md"
        >
          <h2 className="font-display text-xl font-extrabold text-cocoa">
            {editing.id ? `Edit: ${editing.name}` : "Add New Cookie"}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Subtitle / Flavor Tag
              </label>
              <input
                type="text"
                value={editing.subtitle ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, subtitle: e.target.value })
                }
                placeholder="e.g. Seasonal Flavor"
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Single Price ($) *
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                required
                value={editing.price}
                onChange={(e) =>
                  setEditing({ ...editing, price: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Box of 4 Price ($)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={
                  editing.variants?.find((v) => v.id === "box-4")?.price ?? 0
                }
                onChange={(e) => {
                  const boxPrice = Number(e.target.value);
                  const others = (editing.variants ?? []).filter(
                    (v) => v.id !== "box-4"
                  );
                  setEditing({
                    ...editing,
                    variants: [
                      ...others,
                      {
                        id: "box-4",
                        label: "Box of 4",
                        quantity: 4,
                        price: boxPrice,
                      },
                    ],
                  });
                }}
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as Product["category"],
                  })
                }
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              >
                <option value="Classic">Classic</option>
                <option value="Specialty">Specialty</option>
                <option value="Seasonal">Seasonal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-cocoa">
                Promotional Label
              </label>
              <select
                value={editing.badges[0] ?? "NEW!"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    badges: [e.target.value as ProductBadge],
                  })
                }
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              >
                {BADGE_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-cocoa">
                Image URL
              </label>
              <input
                type="text"
                value={editing.image}
                onChange={(e) =>
                  setEditing({ ...editing, image: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-cocoa">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
              />
            </div>

            <div className="flex items-center gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-cocoa">
                <input
                  type="checkbox"
                  checked={Boolean(editing.soldOut)}
                  onChange={(e) =>
                    setEditing({ ...editing, soldOut: e.target.checked })
                  }
                />
                Mark Sold Out
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-cocoa">
                <input
                  type="checkbox"
                  checked={Boolean(editing.archived)}
                  onChange={(e) =>
                    setEditing({ ...editing, archived: e.target.checked })
                  }
                />
                Archive Product
              </label>
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-cocoa px-6 py-2.5 text-sm font-bold text-cream hover:bg-cocoa-dark disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-cocoa/20 bg-cream px-5 py-2.5 text-sm font-semibold text-cocoa hover:bg-rose/20"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Product List */}
      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((product) => (
          <div
            key={product.id}
            className="flex gap-4 rounded-3xl border border-cocoa/10 bg-cream-light p-4 shadow-xs"
          >
            <img
              src={product.image}
              alt={product.name}
              className="h-24 w-24 shrink-0 rounded-2xl object-cover"
            />
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold text-cocoa">
                    {product.name}
                  </h2>
                  <span className="font-display text-sm font-extrabold text-cocoa">
                    ${product.price.toFixed(2)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-cocoa/70">
                  {product.category} •{" "}
                  {product.soldOut
                    ? "Sold Out"
                    : product.archived
                    ? "Archived"
                    : "Active"}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(product)}
                  className="inline-flex items-center gap-1 rounded-full border border-cocoa/20 bg-cream px-3 py-1 text-xs font-bold text-cocoa hover:bg-rose/25"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSoldOut(product)}
                  className="rounded-full bg-rose/35 px-3 py-1 text-xs font-bold text-cocoa hover:bg-rose/55"
                >
                  {product.soldOut ? "Mark Available" : "Mark Sold Out"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
