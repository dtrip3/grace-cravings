import { NextRequest, NextResponse } from "next/server";
import { TAX_RATE } from "@/data/bakery";
import { sendOrderConfirmationEmail } from "@/lib/email";
import {
  attachStripeSessionToOrder,
  createOrder,
  getPickupSlots,
  getPreorderConfig,
  getProducts,
} from "@/lib/store-repository";
import { getStripeClient, isStripeConfigured } from "@/lib/stripe";
import {
  CheckoutCustomerInfo,
  OrderConfirmationData,
  OrderItemRecord,
  OrderRecord,
} from "@/types/store";

interface CheckoutRequestBody {
  customer: CheckoutCustomerInfo;
  items: {
    productId: string;
    variantId: string;
    quantity: number;
  }[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;
    const { customer, items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    if (
      !customer?.firstName?.trim() ||
      !customer?.lastName?.trim() ||
      !customer?.email?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.pickupDate ||
      !customer?.pickupTimeId
    ) {
      return NextResponse.json(
        { error: "Please fill in all required customer and pickup fields." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${customer.pickupDate}T12:00:00`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.getDay() !== 0) {
      return NextResponse.json(
        { error: "Pickup is exclusively available on Sundays." },
        { status: 400 }
      );
    }

    const preorderConfig = await getPreorderConfig();
    if (preorderConfig.state !== "open") {
      return NextResponse.json(
        { error: "Preorders are not currently open." },
        { status: 400 }
      );
    }

    const slots = await getPickupSlots();
    const slot = slots.find((s) => s.id === customer.pickupTimeId);
    if (!slot || !slot.available) {
      return NextResponse.json(
        { error: "The selected pickup time slot is unavailable." },
        { status: 400 }
      );
    }

    // Server-side price lookup (never trust client-submitted prices)
    const products = await getProducts();
    const validatedItems: OrderConfirmationData["items"] = [];
    const orderItemRecords: OrderItemRecord[] = [];
    let subtotal = 0;

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || product.soldOut) {
        return NextResponse.json(
          { error: "One or more selected cookies are no longer available." },
          { status: 400 }
        );
      }

      const quantity = Math.floor(Number(item.quantity));
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 50) {
        return NextResponse.json(
          { error: "Invalid item quantity." },
          { status: 400 }
        );
      }

      const variant = product.variants?.find((v) => v.id === item.variantId) ?? {
        id: "single",
        label: "Single Cookie",
        quantity: 1,
        price: product.price,
      };

      const lineTotal = Number((variant.price * quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      validatedItems.push({
        name: product.name,
        variantLabel: variant.label,
        quantity,
        lineTotal,
      });

      orderItemRecords.push({
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity,
        lineTotal,
      });
    }

    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ord-${Date.now()}`;
    const orderNumber = `GC-${randomCode}`;
    const pickupDateLabel = parsedDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

    const stripeEnabled = isStripeConfigured();

    const orderRecord: OrderRecord = {
      id: orderId,
      orderNumber,
      customerFirstName: customer.firstName.trim(),
      customerLastName: customer.lastName.trim(),
      customerEmail: customer.email.trim(),
      customerPhone: customer.phone.trim(),
      pickupDate: customer.pickupDate,
      pickupDateLabel,
      pickupTime: slot.time,
      pickupTimeId: customer.pickupTimeId,
      status: stripeEnabled ? "Pending Payment" : "Paid",
      paymentStatus: stripeEnabled ? "pending" : "paid",
      subtotal,
      tax,
      total,
      specialInstructions: customer.specialInstructions?.trim() || undefined,
      items: orderItemRecords,
      createdAt: new Date().toISOString(),
    };

    // Reserve pickup slot immediately in local mode; in Stripe mode, webhook reserves upon payment
    await createOrder(orderRecord, customer.pickupTimeId, !stripeEnabled);

    const confirmation: OrderConfirmationData = {
      orderNumber,
      customerName: `${customer.firstName.trim()} ${customer.lastName.trim()}`,
      email: customer.email.trim(),
      pickupDateLabel,
      pickupTime: slot.time,
      subtotal,
      tax,
      total,
      items: validatedItems,
    };

    if (stripeEnabled) {
      const stripe = getStripeClient();
      const origin = request.nextUrl.origin;
      const lineItems = orderItemRecords.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: `${item.productName} (${item.variantLabel})`,
          },
          unit_amount: Math.round(item.unitPrice * 100),
        },
        quantity: item.quantity,
      }));

      if (tax > 0) {
        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: { name: "Estimated Taxes" },
            unit_amount: Math.round(tax * 100),
          },
          quantity: 1,
        });
      }

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: orderRecord.customerEmail,
        line_items: lineItems,
        metadata: {
          orderId: orderRecord.id,
          orderNumber: orderRecord.orderNumber,
          pickupTimeId: customer.pickupTimeId,
        },
        success_url: `${origin}/order-confirmation?order=${encodeURIComponent(
          orderRecord.orderNumber
        )}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?cancelled=1`,
      });

      await attachStripeSessionToOrder(orderRecord.id, session.id);

      return NextResponse.json({
        checkoutUrl: session.url,
        confirmation,
      });
    }

    // Local preview mode: send or log confirmation email right away
    await sendOrderConfirmationEmail(orderRecord);

    return NextResponse.json({ confirmation });
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_FULL") {
      return NextResponse.json(
        { error: "Sorry, that pickup time slot just filled up." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to process checkout request." },
      { status: 400 }
    );
  }
}
