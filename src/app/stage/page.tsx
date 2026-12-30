"use client";

import { Stage } from "@/components/stage/Stage";
import { useQueryFlag, useQueryParam } from "@/lib/useIsClient";

/**
 * /stage/                  projector output
 * /stage/?overlay          transparent overlay for an OBS Browser Source
 * /stage/?overlay=green    overlay on chroma green (hardware keyers)
 * /stage/?preview          embedded preview in the console
 */
export default function StagePage() {
  const preview = useQueryFlag("preview");
  const overlayParam = useQueryParam("overlay");
  return <Stage preview={preview} overlay={overlayParam !== null} chroma={overlayParam === "green"} />;
}
