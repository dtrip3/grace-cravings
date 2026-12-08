import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getOrderById, markOrderRefunded } from "@/lib/store-repository";
import { getStripeClient, isStripeConfigured } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const orderId = String(body?.orderId ?? "");
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus === "refunded") {
      return NextResponse.json(
        { error: "Order has already been refunded." },
        { status: 400 }
      );
    }

    if (isStripeConfigured() && order.stripePaymentIntentId) {
      const stripe = getStripeClient();
      await stripe.refunds.create({
        payment_intent: order.stripePaymentIntentId,
      });
    }

    const updated = await markOrderRefunded(order.id);
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to process refund." },
      { status: 400 }
    );
  }
}
