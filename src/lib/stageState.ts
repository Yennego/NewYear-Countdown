"use client";

import { useSyncExternalStore } from "react";
import { SETTINGS } from "@/config/settings";
import type { Phase } from "./timeline";

export interface StageMessage {
  id: number;
  title: string;
  subtitle?: string;
  style: "lower" | "full";
}

export interface Rehearsal {
  /** Real Date.now() when the rehearsal started. */
  realStart: number;
  /** Programme time at that moment. */
  fakeStart: number;
  /** Real time after which the rehearsal is ignored. */
  expiresAt: number;
}

/**
 * Shared between the stage window (projector) and the control console (laptop).
 * Stored in localStorage so both windows stay in sync and the stage survives a refresh.
 */
export interface StageState {
  mode: "auto" | "manual";
  manualPhase: Phase;
  blackout: boolean;
  showWatermark: boolean;
  message: StageMessage | null;
  rehearsal: Rehearsal | null;
  clockOffsetMs: number;
  /** Bumped by the console to make the stage reload (e.g. after deploying an update). */
  reloadToken: number;
  /** Waiting Room: play one section on repeat (its id), or all sections in order (null). */
  segmentId: string | null;
  /** Programme time (ms) the Waiting Room playlist counts from; moved to jump to a slide. */
  segmentAnchor: number;
}

export const DEFAULT_STAGE_STATE: StageState = {
  mode: "auto",
  manualPhase: "waiting",
  blackout: false,
  showWatermark: true,
  message: null,
  rehearsal: null,
  clockOffsetMs: SETTINGS.clockOffsetSeconds * 1000,
  reloadToken: 0,
  segmentId: null,
  segmentAnchor: 0,
};

const KEY = "watchnight:stage:v1";
const LOCAL_EVENT = "watchnight:stage-change";

let cachedRaw: string | null | undefined;
let cachedState: StageState = DEFAULT_STAGE_STATE;

function read(): StageState {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedState = { ...DEFAULT_STAGE_STATE, ...(raw ? JSON.parse(raw) : {}) };
    } catch {
      cachedState = DEFAULT_STAGE_STATE;
    }
  }
  return cachedState;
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

export function updateStage(patch: Partial<StageState> | ((s: StageState) => Partial<StageState>)) {
  const current = read();
  const next = { ...current, ...(typeof patch === "function" ? patch(current) : patch) };
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

export function useStageState(): StageState {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STAGE_STATE);
}
