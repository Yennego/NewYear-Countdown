"use client";

import React from "react";
import { motion } from "framer-motion";
import { useStageMode } from "@/lib/stageMode";

/**
 * Soft darkening behind overlay text so it stays readable over any camera shot.
 * Not drawn in chroma mode (a keyer can't handle semi-transparent dark areas).
 */
export const Scrim: React.FC<{ position: "bottom" | "center"; strength?: number }> = ({ position, strength = 1 }) => {
    const { chroma } = useStageMode();
    if (chroma) return null;

    const background =
        position === "bottom"
            ? `linear-gradient(to top, rgba(0,0,0,${0.82 * strength}) 0%, rgba(0,0,0,${0.5 * strength}) 45%, transparent 100%)`
            : `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${0.62 * strength}) 0%, rgba(0,0,0,${0.35 * strength}) 40%, transparent 72%)`;

    return (
        <motion.div
            className={position === "bottom" ? "pointer-events-none absolute inset-x-0 bottom-0 h-[48%]" : "pointer-events-none absolute inset-0"}
            style={{ background }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        />
    );
};
