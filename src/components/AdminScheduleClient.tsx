"use client";

import React, { useState } from "react";
import { CalendarClock, Check, Clock, Plus, Trash2 } from "lucide-react";
import {
  PickupSlot,
  PreorderWindowConfig,
  RecurringScheduleSettings,
  ScheduleOverrideSettings,
} from "@/types/store";

const DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

const OVERRIDE_MODES: {
  value: ScheduleOverrideSettings["mode"];
  label: string;
  desc: string;
}[] = [
  {
    value: "auto",
    label: "Automatic (Recurring Schedule)",
    desc: "Follows the weekly open/close days and times below.",
  },
  {
    value: "force_open",
    label: "Manual: Open Preorders Now",
    desc: "Forces the storefront into 'Preorders Are Open!' state.",
  },
  {
    value: "force_upcoming",
    label: "Manual: Upcoming ('Something Sweet Is Coming!')",
    desc: "Shows the upcoming teaser banner with next opening time.",
  },
  {
    value: "force_closed",
    label: "Manual: Close Preorders Early",
    desc: "Closes ordering immediately and shows the closed banner.",
  },
  {
    value: "skip_week",
    label: "Manual: Skip This Week",
    desc: "Pauses this week's preorder window until next opening.",
  },
];

export function AdminScheduleClient({
  initialRecurring,
  initialOverride,
  initialSlots,
  initialEvaluated,
}: {
  initialRecurring: RecurringScheduleSettings;
  initialOverride: ScheduleOverrideSettings;
  initialSlots: PickupSlot[];
  initialEvaluated: PreorderWindowConfig;
}) {
  const [recurring, setRecurring] = useState(initialRecurring);
  const [override, setOverride] = useState(initialOverride);
  const [slots, setSlots] = useState(initialSlots);
  const [evaluated, setEvaluated] = useState(initialEvaluated);
  const [newSlotTime, setNewSlotTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSavedBanner(false);

    try {
      const res = await fetch("/api/admin/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recurringSchedule: recurring,
          scheduleOverride: override,
          pickupSlots: slots,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRecurring(data.recurringSchedule);
        setOverride(data.scheduleOverride);
        setSlots(data.pickupSlots);
        setEvaluated(data.evaluated);
        setSavedBanner(true);
        window.setTimeout(() => setSavedBanner(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const addSlot = () => {
    const trimmed = newSlotTime.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]/g, "");
    setSlots((prev) => [
      ...prev,
      {
        id: id || `slot-${Date.now()}`,
        time: trimmed,
        maxOrders: 5,
        currentOrders: 0,
        available: true,
        remaining: 5,
      },
    ]);
    setNewSlotTime("");
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-script text-2xl font-semibold text-cocoa-light">
            Preorder Windows &amp; Sunday Pickup
          </p>
          <h1 className="font-display text-3xl font-extrabold text-cocoa">
            Schedule Management
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-rose/40 px-4 py-1.5 font-rounded text-xs font-semibold uppercase text-cocoa">
            Live Storefront State: {evaluated.state}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-sm font-bold text-cream transition hover:bg-cocoa-dark disabled:opacity-60"
          >
            {savedBanner ? (
              <>
                <Check className="h-4 w-4" />
                <span>Saved!</span>
              </>
            ) : (
              <span>{saving ? "Saving..." : "Save Schedule"}</span>
            )}
          </button>
        </div>
      </div>

      {/* Mode 2: Manual Override */}
      <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-cocoa" />
          <h2 className="font-display text-xl font-extrabold text-cocoa">
            Manual Override (Priority)
          </h2>
        </div>
        <p className="mt-1 text-xs text-cocoa/70">
          Manual overrides take priority over the recurring schedule below.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OVERRIDE_MODES.map((m) => {
            const active = override.mode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => setOverride({ ...override, mode: m.value })}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-cocoa bg-cocoa text-cream shadow-xs"
                    : "border-cocoa/15 bg-cream text-cocoa hover:bg-rose/20"
                }`}
              >
                <p className="font-display text-sm font-bold">{m.label}</p>
                <p
                  className={`mt-1 text-xs ${
                    active ? "text-cream/80" : "text-cocoa/70"
                  }`}
                >
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mode 1: Recurring Weekly Schedule */}
      <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs">
        <h2 className="font-display text-xl font-extrabold text-cocoa">
          Recurring Weekly Schedule
        </h2>
        <p className="mt-1 text-xs text-cocoa/70">
          Evaluated automatically using your bakery&apos;s local timezone.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Timezone
            </label>
            <input
              type="text"
              value={recurring.timezone}
              onChange={(e) =>
                setRecurring({ ...recurring, timezone: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Opens Day
            </label>
            <select
              value={recurring.openDayOfWeek}
              onChange={(e) =>
                setRecurring({
                  ...recurring,
                  openDayOfWeek: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Opens Time
            </label>
            <input
              type="time"
              value={recurring.openTime}
              onChange={(e) =>
                setRecurring({ ...recurring, openTime: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Closes Day
            </label>
            <select
              value={recurring.closeDayOfWeek}
              onChange={(e) =>
                setRecurring({
                  ...recurring,
                  closeDayOfWeek: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Closes Time
            </label>
            <input
              type="time"
              value={recurring.closeTime}
              onChange={(e) =>
                setRecurring({ ...recurring, closeTime: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-cocoa">
              Sunday Pickup Hours
            </label>
            <input
              type="text"
              value={recurring.pickupHours}
              onChange={(e) =>
                setRecurring({ ...recurring, pickupHours: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-bold uppercase text-cocoa">
              Pickup Location / Instructions
            </label>
            <input
              type="text"
              value={recurring.pickupLocation}
              onChange={(e) =>
                setRecurring({ ...recurring, pickupLocation: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa"
            />
          </div>
        </div>
      </section>

      {/* Sunday Pickup Slots */}
      <section className="rounded-3xl border border-cocoa/15 bg-cream-light p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-cocoa" />
            <h2 className="font-display text-xl font-extrabold text-cocoa">
              Sunday Pickup Slots
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSlotTime}
              onChange={(e) => setNewSlotTime(e.target.value)}
              placeholder="e.g. 1:30 PM"
              className="w-36 rounded-xl border border-cocoa/20 bg-cream px-3 py-1.5 text-sm text-cocoa"
            />
            <button
              type="button"
              onClick={addSlot}
              className="inline-flex items-center gap-1 rounded-full bg-rose px-4 py-1.5 text-xs font-bold text-cocoa hover:bg-rose-soft"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Slot</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {slots.map((slot, index) => (
            <div
              key={slot.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-4">
                <span className="min-w-24 font-display font-bold text-cocoa">
                  {slot.time}
                </span>
                <span className="text-xs text-cocoa/70">
                  {slot.currentOrders} booked / {slot.maxOrders} max
                </span>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-cocoa">
                  <span>Max:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={slot.maxOrders}
                    onChange={(e) => {
                      const nextMax = Math.max(1, Number(e.target.value));
                      setSlots((prev) =>
                        prev.map((s, idx) =>
                          idx === index
                            ? {
                                ...s,
                                maxOrders: nextMax,
                                remaining: Math.max(0, nextMax - s.currentOrders),
                              }
                            : s
                        )
                      );
                    }}
                    className="w-16 rounded-lg border border-cocoa/20 bg-cream-light px-2 py-1 text-xs font-bold text-cocoa"
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setSlots((prev) =>
                      prev.map((s, idx) =>
                        idx === index ? { ...s, available: !s.available } : s
                      )
                    )
                  }
                  className={`rounded-full px-3 py-1 font-rounded text-xs font-semibold ${
                    slot.available
                      ? "bg-rose/45 text-cocoa"
                      : "bg-cocoa/15 text-cocoa/60"
                  }`}
                >
                  {slot.available ? "Enabled" : "Disabled"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSlots((prev) => prev.filter((_, idx) => idx !== index))
                  }
                  aria-label={`Delete ${slot.time}`}
                  className="rounded-full p-1.5 text-cocoa/50 hover:bg-rose/25 hover:text-cocoa"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
