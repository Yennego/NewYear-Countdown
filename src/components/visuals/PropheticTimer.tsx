"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { THEME } from "@/themes";
import { SETTINGS } from "@/config/settings";
import { useCountdownContext } from "@/lib/countdown";
import { useStageMode } from "@/lib/stageMode";
import { finalMinuteNumber } from "@/lib/playlist";

export const PropheticTimer: React.FC = () => {
    const { secondsLeft } = useCountdownContext();
    const { overlay } = useStageMode();
    // Clamp so a manual override outside the final minute still looks right.
    const seconds = Math.min(SETTINGS.timing.sacredSeconds, Math.max(0, secondsLeft));
    const word = THEME.sacred.words[seconds] ?? "";
    // The final-minute scripture stays above the number until the prophetic words take over.
    const minute = finalMinuteNumber(secondsLeft);
    const verse = seconds > 10 && secondsLeft > 0 ? THEME.awakening.finalMinutes?.[minute] : undefined;

    const wordRef = useRef<HTMLDivElement>(null);
    const numberRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (word) {
            // Reveal the word behind the number
            const tl = gsap.timeline();
            tl.fromTo(numberRef.current, { scale: 1 }, { scale: 1.2, duration: 0.2, ease: "power2.out" })
                .fromTo(
                    wordRef.current,
                    { opacity: 0, filter: "blur(12px)", y: 0 },
                    { opacity: 1, filter: "blur(0px)", y: -20, duration: 0.4 },
                    "-=0.1",
                )
                .to(wordRef.current, { opacity: 0, filter: "blur(5px)", y: -40, duration: 0.4, delay: 0.2 });
            return () => {
                tl.kill();
            };
        }
        gsap.to(numberRef.current, { scale: 1, duration: 0.2 });
    }, [seconds, word]);

    return (
        <div className="relative flex flex-col items-center justify-center">
            {/* Background Pulse */}
            <div className="absolute w-[500px] h-[500px] bg-gold/5 rounded-full animate-heartbeat scale-150 blur-3xl" />

            {/* Final-minute scripture (until the last 10 seconds) */}
            <div className="absolute -top-44 w-[80vw] flex justify-center pointer-events-none">
                <AnimatePresence>
                    {verse && (
                        <motion.div
                            key={minute}
                            initial={{ opacity: 0, filter: "blur(8px)" }}
                            animate={{ opacity: 1, filter: "blur(0px)" }}
                            exit={{ opacity: 0, filter: "blur(10px)" }}
                            transition={{ duration: 1 }}
                            className="text-center"
                        >
                            <p className={`text-3xl md:text-4xl font-light text-white ${overlay ? "text-overlay" : "text-glow-white"}`}>
                                {verse.text}
                            </p>
                            {verse.reference && (
                                <p className={`mt-3 text-lg text-gold font-semibold tracking-widest uppercase italic ${overlay ? "text-overlay" : ""}`}>
                                    — {verse.reference}
                                </p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Prophetic Word */}
            <div
                ref={wordRef}
                className="absolute -top-32 text-4xl md:text-6xl font-bold tracking-[0.4em] text-gold opacity-0 filter blur-lg pointer-events-none whitespace-nowrap"
            >
                {word}
            </div>

            {/* Main Countdown Number */}
            <div
                ref={numberRef}
                className="text-[12rem] md:text-[18rem] font-light tracking-tighter text-white tabular-nums text-glow-white leading-none"
            >
                {seconds}
            </div>

            <div className={`mt-8 text-gold tracking-[1em] uppercase text-sm font-bold ${overlay ? "opacity-90 text-overlay" : "opacity-40"}`}>
                {THEME.sacred.caption}
            </div>
        </div>
    );
};
