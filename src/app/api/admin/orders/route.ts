import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getOrders, updateOrderStatus } from "@/lib/store-repository";
import { OrderStatus } from "@/types/store";

const VALID_STATUSES: OrderStatus[] = [
  "Pending Payment",
  "Paid",
  "Preparing",
  "Ready for Pickup",
  "Picked Up",
  "Cancelled",
  "Refunded",
];

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body?.id ?? "");
    const status = body?.status as OrderStatus;

    if (!id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid order ID or status." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 400 }
    );
  }
}
