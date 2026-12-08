import {
  PreorderState,
  PreorderWindowConfig,
  RecurringScheduleSettings,
  ScheduleOverrideSettings,
} from "@/types/store";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

function toMinutesOfWeek(day: number, hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  return day * 1440 + Number(hStr) * 60 + Number(mStr || 0);
}

function getLocalDayAndTime(timezone: string): { day: number; minutes: number } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Thu";
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const day = map[weekdayStr] ?? now.getDay();
    return { day, minutes: day * 1440 + (hour % 24) * 60 + minute };
  } catch {
    const now = new Date();
    return {
      day: now.getDay(),
      minutes: now.getDay() * 1440 + now.getHours() * 60 + now.getMinutes(),
    };
  }
}

export function evaluatePreorderWindow(
  recurring: RecurringScheduleSettings,
  override: ScheduleOverrideSettings
): PreorderWindowConfig {
  const opensAtLabel =
    override.customOpensAtLabel?.trim() ||
    `${DAY_NAMES[recurring.openDayOfWeek]} at ${formatTime12h(
      recurring.openTime
    )}`;
  const closesAtLabel =
    override.customClosesAtLabel?.trim() ||
    `${DAY_NAMES[recurring.closeDayOfWeek]} at ${formatTime12h(
      recurring.closeTime
    )}`;
  const nextOpeningLabel = `Next ${DAY_NAMES[recurring.openDayOfWeek]} at ${formatTime12h(
    recurring.openTime
  )}`;

  // Mode 2: Manual override takes priority
  if (override.mode === "force_open") {
    return {
      state: "open",
      opensAtLabel,
      closesAtLabel,
      nextOpeningLabel,
      pickupDayLabel: "This Sunday",
    };
  }
  if (override.mode === "force_closed" || override.mode === "skip_week") {
    return {
      state: "closed",
      opensAtLabel,
      closesAtLabel,
      nextOpeningLabel,
      pickupDayLabel: "Next Sunday",
    };
  }
  if (override.mode === "force_upcoming") {
    return {
      state: "upcoming",
      opensAtLabel,
      closesAtLabel,
      nextOpeningLabel,
      pickupDayLabel: "This Sunday",
    };
  }

  // Mode 1: Recurring weekly schedule in bakery's local timezone
  const { minutes: nowMin } = getLocalDayAndTime(recurring.timezone);
  const openMin = toMinutesOfWeek(recurring.openDayOfWeek, recurring.openTime);
  const closeMin = toMinutesOfWeek(
    recurring.closeDayOfWeek,
    recurring.closeTime
  );

  let isOpen = false;
  if (openMin <= closeMin) {
    isOpen = nowMin >= openMin && nowMin <= closeMin;
  } else {
    isOpen = nowMin >= openMin || nowMin <= closeMin;
  }

  let state: PreorderState = "closed";
  if (isOpen) {
    state = "open";
  } else if (nowMin < openMin) {
    state = "upcoming";
  } else {
    state = "closed";
  }

  return {
    state,
    opensAtLabel,
    closesAtLabel,
    nextOpeningLabel,
    pickupDayLabel: "This Sunday",
  };
}
