"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MIDNIGHT, programNow } from "./clock";
import { phaseFor, type Phase } from "./timeline";
import type { StageState } from "./stageState";

export interface CountdownValue {
  /** Whole seconds until midnight (ceil). 1 during the final second, 0 at midnight, negative after. */
  secondsLeft: number;
  /** Phase the timeline says should be showing right now. */
  autoPhase: Phase;
  /** Programme "now" in ms, refreshed once per second. */
  now: number;
}

function compute(state: Pick<StageState, "rehearsal" | "clockOffsetMs">): CountdownValue {
  const now = programNow(state.rehearsal, state.clockOffsetMs);
  const secondsLeft = Math.ceil((MIDNIGHT - now) / 1000);
  return { secondsLeft, autoPhase: phaseFor(secondsLeft), now };
}

/** Ticks on every second boundary of the programme clock. */
export function useCountdown(state: Pick<StageState, "rehearsal" | "clockOffsetMs">): CountdownValue {
  const { rehearsal, clockOffsetMs } = state;
  const [value, setValue] = useState(() => compute({ rehearsal, clockOffsetMs }));

  useEffect(() => {
    const tick = () => {
      const next = compute({ rehearsal, clockOffsetMs });
      setValue((prev) =>
        prev.secondsLeft === next.secondsLeft && prev.autoPhase === next.autoPhase ? prev : next,
      );
    };
    tick();
    // Poll often so second changes land within ~50ms of the real boundary.
    const id = setInterval(tick, 50);
    return () => clearInterval(id);
  }, [rehearsal, clockOffsetMs]);

  return value;
}

const CountdownContext = createContext<CountdownValue>({ secondsLeft: 0, autoPhase: "waiting", now: 0 });

export const CountdownProvider = CountdownContext.Provider;

export function useCountdownContext() {
  return useContext(CountdownContext);
}
