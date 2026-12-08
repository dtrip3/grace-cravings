import React from "react";
import { getScheduleSettings } from "@/lib/store-repository";
import { AdminScheduleClient } from "@/components/AdminScheduleClient";

export const dynamic = "force-dynamic";

export default async function AdminSchedulePage() {
  const settings = await getScheduleSettings();
  return (
    <AdminScheduleClient
      initialRecurring={settings.recurringSchedule}
      initialOverride={settings.scheduleOverride}
      initialSlots={settings.pickupSlots}
      initialEvaluated={settings.evaluated}
    />
  );
}
