import React from "react";
import { getOrders } from "@/lib/store-repository";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  return <AdminOrdersClient initialOrders={orders} />;
}
