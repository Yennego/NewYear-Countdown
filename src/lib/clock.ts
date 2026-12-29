import { THEME } from "@/themes";
import { SETTINGS } from "@/config/settings";
import type { Rehearsal } from "./stageState";

/** Midnight, Jan 1 of the theme year, in the laptop's local time zone. */
export const MIDNIGHT = new Date(THEME.year, 0, 1, 0, 0, 0, 0).getTime();

export function isRehearsalActive(rehearsal: Rehearsal | null, real = Date.now()): rehearsal is Rehearsal {
  return !!rehearsal && real < rehearsal.expiresAt;
}

/** The programme's notion of "now": real time + offset, or the rehearsal clock. */
export function programNow(rehearsal: Rehearsal | null, clockOffsetMs: number, real = Date.now()): number {
  if (isRehearsalActive(rehearsal, real)) {
    return rehearsal.fakeStart + (real - rehearsal.realStart);
  }
  return real + clockOffsetMs;
}

/**
 * Turn "23:58:30" (or "23:58") into a rehearsal start time.
 * Evening times are Dec 31; morning times (before noon) are Jan 1.
 */
export function rehearsalFromTime(hhmmss: string, real = Date.now()): Rehearsal | null {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(hhmmss.trim());
  if (!match) return null;
  const [h, m, s] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  if (h > 23 || m > 59 || s > 59) return null;
  const fake =
    h < 12
      ? new Date(THEME.year, 0, 1, h, m, s)
      : new Date(THEME.year - 1, 11, 31, h, m, s);
  return {
    realStart: real,
    fakeStart: fake.getTime(),
    expiresAt: real + SETTINGS.rehearsalExpiryMinutes * 60_000,
  };
}

export function formatClock(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function formatDuration(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? "+" : "";
  const t = Math.abs(totalSeconds);
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const hms = [h, m, s].map((n) => n.toString().padStart(2, "0")).join(":");
  return `${sign}${d > 0 ? `${d}d ` : ""}${hms}`;
}
