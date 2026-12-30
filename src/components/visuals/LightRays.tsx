"use client";

import React from "react";
import { motion } from "framer-motion";
import { THEME } from "@/themes";
import { useStageMode } from "@/lib/stageMode";

/** Hex "#D4AF37" → "212, 175, 55" for use inside rgba(). */
function rgb(hex: string): string {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/**
 * Light rays bursting out from the centre of the screen at midnight, then slowly turning.
 * Sits above the firework canvas (which paints its own black background) and blends with "screen",
 * so it only ever adds light.
 */
export const LightRays: React.FC<{ originY?: string; delay?: number }> = ({ originY = "46%", delay = 0.2 }) => {
    const { overlay } = useStageMode();
    const c = rgb(THEME.colors.primary);
    // Soft-edged rays (fade in and out across each beam) every 10°.
    const rays = `repeating-conic-gradient(from 0deg at 50% 50%, rgba(${c}, 0) 0deg, rgba(${c}, 0.24) 1.5deg, rgba(${c}, 0) 3deg, rgba(${c}, 0) 10deg)`;
    // Light is strongest at the centre and gone before the screen edges.
    const fade = `radial-gradient(circle 75vmax at 50% 50%, black 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0.15) 60%, transparent 100%)`;

    return (
        <div
            className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
            // Over a camera feed, half strength so the picture isn't washed out.
            style={{ mixBlendMode: "screen", opacity: overlay ? 0.5 : 1 }}
            aria-hidden
        >
            {/* Core glow */}
            <motion.div
                className="absolute left-1/2 h-[70vmin] w-[70vmin] -ml-[35vmin] -mt-[35vmin] rounded-full"
                style={{ top: originY, background: `radial-gradient(circle, rgba(${c}, 0.35) 0%, rgba(${c}, 0) 65%)` }}
                initial={{ opacity: 0, scale: 0.2 }}
                animate={{ opacity: [0, 1, 0.45], scale: [0.2, 1.2, 1] }}
                transition={{ duration: 3, delay, times: [0, 0.35, 1], ease: "easeOut" }}
            />

            {/* Rays: burst outward, then keep turning slowly */}
            <motion.div
                className="absolute left-1/2 h-[220vmax] w-[220vmax] -ml-[110vmax] -mt-[110vmax]"
                style={{ top: originY }}
                initial={{ opacity: 0, scale: 0.15 }}
                animate={{ opacity: [0, 1, 0.5], scale: [0.15, 1.05, 1] }}
                transition={{ duration: 3.5, delay, times: [0, 0.4, 1], ease: [0.16, 1, 0.3, 1] }}
            >
                <motion.div
                    className="h-full w-full"
                    style={{ background: rays, maskImage: fade, WebkitMaskImage: fade }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 90, ease: "linear", repeat: Infinity }}
                />
            </motion.div>
        </div>
    );
};
