import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getBakerySettings,
  saveBakerySettings,
} from "@/lib/store-repository";
import { BakerySettings } from "@/types/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getBakerySettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as BakerySettings;
    const saved = await saveBakerySettings({
      aboutHeadline: body.aboutHeadline?.trim() || "A Little About Us",
      aboutParagraphs: Array.isArray(body.aboutParagraphs)
        ? body.aboutParagraphs.map((p) => p.trim()).filter(Boolean)
        : [],
      contactEmail: body.contactEmail?.trim() || "hello@graceandcravings.com",
      instagramHandle: body.instagramHandle?.trim() || "@graceandcravings",
      taxRate: Math.max(0, Number(body.taxRate) || 0),
    });
    return NextResponse.json({ settings: saved });
  } catch {
    return NextResponse.json(
      { error: "Failed to save bakery settings." },
      { status: 400 }
    );
  }
}
