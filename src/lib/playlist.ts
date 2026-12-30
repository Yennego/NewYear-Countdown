import type { Segment, Slide } from "@/themes/types";
import { SETTINGS } from "@/config/settings";

/** One timed screen in the Waiting Room: a section title card (`slide: null`) or a slide. */
export interface PlaylistItem {
  segment: Segment;
  slide: Slide | null;
  /** Seconds on screen. */
  duration: number;
}

/** Longer text stays up longer, so people can read it through. */
export function slideDuration(slide: Slide | null): number {
  const { titleCard, base, maxExtra, charsPerExtraSecond } = SETTINGS.slides;
  if (!slide) return titleCard;
  const extra = Math.max(0, slide.text.length - 80) / charsPerExtraSecond;
  return Math.round(base[slide.kind] + Math.min(maxExtra, extra));
}

/** All sections in order (`segmentId` null), or just one section on repeat. */
export function buildPlaylist(segments: Segment[], segmentId: string | null): PlaylistItem[] {
  const chosen = segmentId ? segments.filter((s) => s.id === segmentId) : segments;
  const list = chosen.length > 0 ? chosen : segments;
  return list.flatMap((segment) => [
    { segment, slide: null, duration: slideDuration(null) },
    ...segment.slides.map((slide) => ({ segment, slide, duration: slideDuration(slide) })),
  ]);
}

export interface PlaylistPosition {
  index: number;
  item: PlaylistItem;
  /** Seconds since this item started. */
  offset: number;
  /** Seconds from the start of the loop to the start of each item. */
  starts: number[];
  total: number;
}

/**
 * Where the playlist is at programme time `now`, counting from `anchor`.
 * Derived from the shared clock, so every window (projector, OBS, preview) shows the same slide.
 */
export function playlistPosition(items: PlaylistItem[], now: number, anchor: number): PlaylistPosition | null {
  if (items.length === 0) return null;
  const starts: number[] = [];
  let total = 0;
  for (const item of items) {
    starts.push(total);
    total += item.duration;
  }
  const elapsed = Math.floor((now - anchor) / 1000);
  const t = ((elapsed % total) + total) % total;
  let index = items.length - 1;
  for (let i = 0; i < items.length; i++) {
    if (t < starts[i] + items[i].duration) {
      index = i;
      break;
    }
  }
  return { index, item: items[index], offset: t - starts[index], starts, total };
}

/** Anchor that makes item `index` start right now. */
export function anchorForIndex(pos: PlaylistPosition, index: number, now: number): number {
  const n = pos.starts.length;
  const i = ((index % n) + n) % n;
  return now - pos.starts[i] * 1000;
}

/** Scripture under the countdown for the current final minute (10 … 1), if any. */
export function finalMinuteNumber(secondsLeft: number): number {
  // Changes together with the minute pulse (e.g. 10 appears as 10:00 becomes 09:59).
  return Math.floor(secondsLeft / 60) + 1;
}
