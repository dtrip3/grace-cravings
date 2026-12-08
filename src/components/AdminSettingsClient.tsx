"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, CircleDashed, Settings } from "lucide-react";
import { BakerySettings } from "@/types/store";

interface IntegrationStatus {
  supabase: boolean;
  stripe: boolean;
  resend: boolean;
}

export function AdminSettingsClient({
  initialSettings,
  integrations,
}: {
  initialSettings: BakerySettings;
  integrations: IntegrationStatus;
}) {
  const [headline, setHeadline] = useState(initialSettings.aboutHeadline);
  const [aboutText, setAboutText] = useState(
    initialSettings.aboutParagraphs.join("\n\n")
  );
  const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail);
  const [instagramHandle, setInstagramHandle] = useState(
    initialSettings.instagramHandle
  );
  const [taxRate, setTaxRate] = useState(initialSettings.taxRate);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const paragraphs = aboutText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aboutHeadline: headline,
          aboutParagraphs: paragraphs,
          contactEmail,
          instagramHandle,
          taxRate,
        }),
      });
      if (res.ok) {
        setSaved(true);
        window.setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const integrationRows = [
    {
      name: "Supabase Database & Auth",
      connected: integrations.supabase,
      envHint: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY",
    },
    {
      name: "Stripe Checkout & Webhooks",
      connected: integrations.stripe,
      envHint: "STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET",
    },
    {
      name: "Resend Confirmation Emails",
      connected: integrations.resend,
      envHint: "RESEND_API_KEY",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-script text-2xl font-semibold text-cocoa-light">
          Storefront &amp; Launch Readiness
        </p>
        <h1 className="font-display text-3xl font-extrabold text-cocoa">
          Bakery Settings
        </h1>
      </div>

      {/* Launch Readiness Checklist */}
      <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-cocoa" />
          <h2 className="font-display text-xl font-extrabold text-cocoa">
            Production Integration Status
          </h2>
        </div>
        <p className="mt-1 text-xs text-cocoa/70">
          Add keys to <code>.env.local</code> (or Vercel Environment Variables) to
          switch from local preview mode to live production services.
        </p>

        <ul className="mt-4 space-y-2.5">
          {integrationRows.map((item) => (
            <li
              key={item.name}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-2.5">
                {item.connected ? (
                  <CheckCircle2 className="h-4 w-4 text-cocoa" />
                ) : (
                  <CircleDashed className="h-4 w-4 text-cocoa/50" />
                )}
                <div>
                  <p className="font-bold text-cocoa">{item.name}</p>
                  <p className="text-xs text-cocoa/65">{item.envHint}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-rounded text-xs font-semibold ${
                  item.connected
                    ? "bg-rose/45 text-cocoa"
                    : "bg-cocoa/10 text-cocoa/70"
                }`}
              >
                {item.connected ? "Connected" : "Local Preview Mode"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Editable About & Contact Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs"
      >
        <h2 className="font-display text-xl font-extrabold text-cocoa">
          Editable Storefront Copy
        </h2>

        <div>
          <label className="block text-xs font-bold uppercase text-cocoa">
            About Section Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2 text-sm text-cocoa"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-cocoa">
            About Section Copy (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={6}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Instagram Handle
            </label>
            <input
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Tax Rate (e.g. 0.07 for 7%)
            </label>
            <input
              type="number"
              step="0.005"
              min="0"
              max="0.25"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-sm font-bold text-cream transition hover:bg-cocoa-dark disabled:opacity-60"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              <span>Settings Saved!</span>
            </>
          ) : (
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          )}
        </button>
      </form>
    </div>
  );
}
