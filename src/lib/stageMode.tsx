"use client";

import { createContext, useContext } from "react";

/**
 * How the stage is being rendered.
 * - projector (default): full-screen visuals with their own backgrounds.
 * - overlay: transparent page for an OBS Browser Source, laid over the camera feed.
 * - chroma: like overlay, but on solid green for hardware switchers / keyers that need a key colour.
 */
export interface StageMode {
  overlay: boolean;
  chroma: boolean;
}

export const CHROMA_GREEN = "#00B140";

const StageModeContext = createContext<StageMode>({ overlay: false, chroma: false });

export const StageModeProvider = StageModeContext.Provider;

export function useStageMode(): StageMode {
  return useContext(StageModeContext);
}
