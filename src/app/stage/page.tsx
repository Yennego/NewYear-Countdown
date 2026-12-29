"use client";

import { Stage } from "@/components/stage/Stage";
import { useQueryFlag } from "@/lib/useIsClient";

export default function StagePage() {
  const preview = useQueryFlag("preview");
  return <Stage preview={preview} />;
}
