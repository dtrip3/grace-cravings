import React from "react";
import { getPreorderConfig, getProducts } from "@/lib/store-repository";
import { MenuClient } from "@/components/MenuClient";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const [products, preorderConfig] = await Promise.all([
    getProducts(),
    getPreorderConfig(),
  ]);
  return <MenuClient products={products} preorderConfig={preorderConfig} />;
}
