"use client";

import { useSyncExternalStore } from "react";

/**
 * Sermon library for the Sunday show. Kept in this browser's localStorage, so prepare sermons on the
 * laptop that runs the service (or use Export / Import to move them between machines).
 */

export interface SermonPoint {
  text: string;
  reference?: string;
}

export interface Sermon {
  id: string;
  /** "YYYY-MM-DD" */
  date: string;
  title: string;
  series?: string;
  preacher?: string;
  /** Shown on the title card, e.g. "John 3:16". */
  mainReference?: string;
  /** References to look up and show, in order. */
  scriptures: string[];
  points: SermonPoint[];
}

const KEY = "lcc:sermons:v1";
const LOCAL_EVENT = "lcc:sermons-change";
const EMPTY: Sermon[] = [];

let cachedRaw: string | null | undefined;
let cached: Sermon[] = EMPTY;

function read(): Sermon[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      cached = Array.isArray(parsed) ? parsed.filter(isSermon) : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(list: Sermon[]) {
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  localStorage.setItem(KEY, JSON.stringify(sorted));
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCAL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCAL_EVENT, onChange);
  };
}

export function useSermons(): Sermon[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function saveSermon(sermon: Sermon) {
  const list = read().filter((s) => s.id !== sermon.id);
  write([...list, sermon]);
}

export function deleteSermon(id: string) {
  write(read().filter((s) => s.id !== id));
}

export function newSermonId(): string {
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Next Sunday (or today, if it is Sunday) as "YYYY-MM-DD", local time. */
export function nextSunday(from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* ---------- points: one per line, optional " | reference" ---------- */

export function pointsToText(points: SermonPoint[]): string {
  return points.map((p) => (p.reference ? `${p.text} | ${p.reference}` : p.text)).join("\n");
}

export function textToPoints(text: string): SermonPoint[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const bar = line.lastIndexOf("|");
      if (bar === -1) return { text: line };
      const reference = line.slice(bar + 1).trim();
      const body = line.slice(0, bar).trim();
      return reference ? { text: body, reference } : { text: body };
    });
}

/* ---------- export / import ---------- */

export function exportSermons() {
  const blob = new Blob([JSON.stringify({ kind: "lcc-sermons", version: 1, sermons: read() }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lcc-sermons-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Merges sermons from an exported file (same id → replaced). Returns how many were imported. */
export async function importSermons(file: File): Promise<number> {
  const data = JSON.parse(await file.text());
  const incoming: unknown[] = Array.isArray(data) ? data : Array.isArray(data?.sermons) ? data.sermons : [];
  const valid = incoming.filter(isSermon);
  if (valid.length === 0) throw new Error("No sermons found in that file.");
  const ids = new Set(valid.map((s) => s.id));
  write([...read().filter((s) => !ids.has(s.id)), ...valid]);
  return valid.length;
}

function isSermon(x: unknown): x is Sermon {
  if (!x || typeof x !== "object") return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.id === "string" &&
    typeof s.date === "string" &&
    typeof s.title === "string" &&
    Array.isArray(s.scriptures) &&
    s.scriptures.every((r) => typeof r === "string") &&
    Array.isArray(s.points) &&
    s.points.every((p) => p && typeof p === "object" && typeof (p as SermonPoint).text === "string")
  );
}
