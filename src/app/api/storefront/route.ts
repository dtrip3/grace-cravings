import { NextResponse } from "next/server";
import {
  getPickupSlots,
  getPreorderConfig,
  getProducts,
} from "@/lib/store-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const [products, preorderConfig, pickupSlots] = await Promise.all([
    getProducts(),
    getPreorderConfig(),
    getPickupSlots(),
  ]);
  return NextResponse.json({ products, preorderConfig, pickupSlots });
}
