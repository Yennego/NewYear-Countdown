"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { THEME } from "@/themes";
import { useCountdownContext } from "@/lib/countdown";
import { finalMinuteNumber } from "@/lib/playlist";

/**
 * The final 10-minute countdown: a different scripture each minute, changing together
 * with the minute pulse. Renders nothing outside the final minutes.
 */
export const FinalMinuteVerse: React.FC<{ lower?: boolean }> = ({ lower = false }) => {
    const { secondsLeft } = useCountdownContext();
    const minute = finalMinuteNumber(secondsLeft);
    const verse = secondsLeft > 0 ? THEME.awakening.finalMinutes?.[minute] : undefined;

    return (
        <AnimatePresence mode="wait">
            {verse && (
                <motion.div
                    key={minute}
                    initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="text-center"
                >
                    <p
                        className={clsx(
                            "text-white",
                            lower ? "text-3xl font-normal text-overlay" : "text-3xl md:text-4xl font-light text-glow-white",
                        )}
                    >
                        {verse.text}
                    </p>
                    {verse.reference && (
                        <p
                            className={clsx(
                                "mt-3 text-gold font-semibold tracking-widest uppercase italic",
                                lower ? "text-base text-overlay" : "text-lg",
                            )}
                        >
                            — {verse.reference}
                        </p>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};
