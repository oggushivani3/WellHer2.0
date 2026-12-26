/**
 * Safe timezone-aware date and greeting helpers for WellHer.
 * Reused across the Dashboard, NutriTech daily tracker, and streaks.
 */

export function resolveSafeTimezone(timezone?: string | null): string {
  const candidate = timezone?.trim();
  if (!candidate) return "UTC";

  try {
    Intl.DateTimeFormat(undefined, { timeZone: candidate });
    return candidate;
  } catch {
    return "UTC";
  }
}

export function getGreetingForTimezone(
  timezone?: string | null,
  now: Date = new Date()
): string {
  const safeTz = resolveSafeTimezone(timezone);

  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "numeric",
    hour12: false,
  }).format(now);

  const hour = Number.parseInt(hourStr, 10) % 24;

  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Welcome back";
}

export function formatDisplayDate(
  timezone?: string | null,
  now: Date = new Date()
): string {
  const safeTz = resolveSafeTimezone(timezone);

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: safeTz,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
}

export function formatShortDate(
  value: Date | string,
  timezone?: string | null
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";

  const safeTz = resolveSafeTimezone(timezone);

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: safeTz,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getDisplayFirstName(
  preferredName?: string | null,
  fullName?: string | null
): string {
  const preferred = preferredName?.trim();
  if (preferred) return preferred;

  const first = fullName?.trim().split(/\s+/)[0];
  return first || "there";
}
