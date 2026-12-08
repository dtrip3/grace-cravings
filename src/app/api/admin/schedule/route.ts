import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getScheduleSettings,
  saveScheduleSettings,
} from "@/lib/store-repository";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getScheduleSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await saveScheduleSettings({
      recurringSchedule: body.recurringSchedule,
      scheduleOverride: body.scheduleOverride,
      pickupSlots: body.pickupSlots,
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to save schedule settings." },
      { status: 400 }
    );
  }
}
