import { SETTINGS } from "@/config/settings";

export type Phase = "waiting" | "awakening" | "sacred" | "midnight" | "prayer";

export const PHASES: { id: Phase; label: string; key: string; when: string }[] = [
  { id: "waiting", label: "Waiting Room", key: "1", when: "Before 11:00 PM" },
  { id: "awakening", label: "Countdown", key: "2", when: "11:00 PM" },
  { id: "sacred", label: "Sacred Moment", key: "3", when: "11:59 PM" },
  { id: "midnight", label: "Midnight", key: "4", when: "12:00 AM" },
  { id: "prayer", label: "Prayer & Declaration", key: "5", when: `12:0${SETTINGS.timing.midnightMinutes} AM` },
];

/**
 * The single source of truth for which phase is on screen in automatic mode.
 * `secondsLeft` is the whole number of seconds until midnight (ceil), so it reads
 * 1 during the final second and 0 at midnight; negative afterwards.
 */
export function phaseFor(secondsLeft: number): Phase {
  const { awakeningMinutes, sacredSeconds, midnightMinutes } = SETTINGS.timing;
  if (secondsLeft > awakeningMinutes * 60) return "waiting";
  if (secondsLeft > sacredSeconds) return "awakening";
  if (secondsLeft > 0) return "sacred";
  if (secondsLeft > -midnightMinutes * 60) return "midnight";
  return "prayer";
}
