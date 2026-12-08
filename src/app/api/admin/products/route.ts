import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getProducts, upsertProduct } from "@/lib/store-repository";
import { Product } from "@/types/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = await getProducts(true);
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Product & { archived?: boolean };
    if (!body.name?.trim() || !body.description?.trim()) {
      return NextResponse.json(
        { error: "Product name and description are required." },
        { status: 400 }
      );
    }

    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Invalid price." }, { status: 400 });
    }

    const id =
      body.id?.trim() ||
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const saved = await upsertProduct({
      ...body,
      id,
      slug: body.slug?.trim() || id,
      name: body.name.trim(),
      description: body.description.trim(),
      price: Number(price.toFixed(2)),
      image: body.image?.trim() || "/images/brown-butter-choc-chip.jpg",
      sortOrder: Number(body.sortOrder) || 10,
    });

    return NextResponse.json({ product: saved });
  } catch {
    return NextResponse.json(
      { error: "Failed to save product." },
      { status: 400 }
    );
  }
}
