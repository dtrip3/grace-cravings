import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/store-repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const orderNumber = request.nextUrl.searchParams.get("order")?.trim();
  if (!orderNumber) {
    return NextResponse.json({ error: "Missing order number." }, { status: 400 });
  }

  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({
    confirmation: {
      orderNumber: order.orderNumber,
      customerName: `${order.customerFirstName} ${order.customerLastName}`,
      email: order.customerEmail,
      pickupDateLabel: order.pickupDateLabel,
      pickupTime: order.pickupTime,
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      items: order.items.map((item) => ({
        name: item.productName,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
    },
  });
}
