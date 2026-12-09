import fs from "fs/promises";
import path from "path";
import { Resend } from "resend";
import { OrderRecord } from "@/types/store";

const EMAIL_LOG_FILE = process.env.VERCEL
  ? "/tmp/.data/sent-emails.json"
  : path.join(process.cwd(), ".data", "sent-emails.json");

export async function sendOrderConfirmationEmail(order: OrderRecord) {
  const subject = `Grace & Cravings — Order ${order.orderNumber} Confirmed!`;
  const itemsHtml = order.items
    .map(
      (item) =>
        `<li>${item.quantity}&times; ${item.productName} (${item.variantLabel}) — $${item.lineTotal.toFixed(2)}</li>`
    )
    .join("");

  const html = `
    <div style="font-family: sans-serif; color: #76332D; background: #FDE6D1; padding: 24px; border-radius: 16px;">
      <h1 style="margin-top: 0;">Your Order Is Confirmed!</h1>
      <p>Hi ${order.customerFirstName},</p>
      <p>Thank you for choosing Grace &amp; Cravings! Your preorder has officially been received, and we can't wait for you to enjoy your cookies.</p>
      <div style="background: #FFF4EA; padding: 16px; border-radius: 12px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Order Number:</strong> ${order.orderNumber}</p>
        <p style="margin: 4px 0;"><strong>Pickup Day:</strong> ${order.pickupDateLabel}</p>
        <p style="margin: 4px 0;"><strong>Pickup Time:</strong> ${order.pickupTime}</p>
      </div>
      <h3>Your Cookies</h3>
      <ul>${itemsHtml}</ul>
      <p><strong>Total Paid:</strong> $${order.total.toFixed(2)}</p>
      <p>Please make sure to arrive during your selected pickup window!</p>
      <p>Thank you for supporting our little bakery!</p>
    </div>
  `;

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const resend = new Resend(apiKey);
    const from =
      process.env.RESEND_FROM_EMAIL ||
      "Grace & Cravings <orders@graceandcravings.com>";
    await resend.emails.send({
      from,
      to: order.customerEmail,
      subject,
      html,
    });
    return { sentVia: "resend" as const };
  }

  // Local dev fallback: record email payload for inspection
  try {
    await fs.mkdir(path.dirname(EMAIL_LOG_FILE), { recursive: true });
    let existing: unknown[] = [];
    try {
      const raw = await fs.readFile(EMAIL_LOG_FILE, "utf8");
      existing = JSON.parse(raw);
    } catch {
      existing = [];
    }
    existing.unshift({
      to: order.customerEmail,
      subject,
      orderNumber: order.orderNumber,
      sentAt: new Date().toISOString(),
    });
    await fs.writeFile(
      EMAIL_LOG_FILE,
      JSON.stringify(existing.slice(0, 25), null, 2),
      "utf8"
    );
  } catch {
    // Ignore local log failures
  }
  return { sentVia: "local-log" as const };
}
