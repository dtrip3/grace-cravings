import React from "react";
import { getBakerySettings } from "@/lib/store-repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isStripeConfigured } from "@/lib/stripe";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getBakerySettings();
  return (
    <AdminSettingsClient
      initialSettings={settings}
      integrations={{
        supabase: isSupabaseConfigured(),
        stripe: isStripeConfigured(),
        resend: Boolean(process.env.RESEND_API_KEY),
      }}
    />
  );
}
