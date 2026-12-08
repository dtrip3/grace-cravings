import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { sendOrderConfirmationEmail } from "@/lib/email";
import {
  getOrderByStripeSession,
  markOrderPaid,
  markOrderRefunded,
} from "@/lib/store-repository";
import { getStripeClient } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get("stripe-signature");

  if (!webhookSecret || !sig) {
    return NextResponse.json(
      { error: "Missing Stripe webhook secret or signature." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    const existing =
      (orderId ? await markOrderPaid(orderId, String(session.payment_intent || "")) : null) ??
      (await getOrderByStripeSession(session.id).then((o) =>
        o ? markOrderPaid(o.id, String(session.payment_intent || "")) : null
      ));

    if (existing) {
      await sendOrderConfirmationEmail(existing);
    }
  } else if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    if (charge.payment_intent) {
      // Find matching order if needed
      const { getOrders } = await import("@/lib/store-repository");
      const orders = await getOrders();
      const match = orders.find(
        (o) => o.stripePaymentIntentId === String(charge.payment_intent)
      );
      if (match) {
        await markOrderRefunded(match.id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
