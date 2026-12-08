import React from "react";
import { getProducts } from "@/lib/store-repository";
import { AdminProductsClient } from "@/components/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await getProducts(true);
  return <AdminProductsClient initialProducts={products} />;
}
