"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FireworkEngine, FORMATION_TIMING } from "./FireworkEngine";
import { LightRays } from "./LightRays";
import { Scrim } from "./Scrim";
import { THEME } from "@/themes";
import { useStageMode } from "@/lib/stageMode";

export const MidnightMoment: React.FC = () => {
    const { overlay } = useStageMode();
    const { declaration, subtext, quote, quoteReference, formationText } = THEME.midnight;
    const formation = formationText === false ? undefined : formationText || String(THEME.year);

    const [showFlash, setShowFlash] = useState(true);
    const [showDeclaration, setShowDeclaration] = useState(!formation);

    const onFormationDone = useCallback(() => setShowDeclaration(true), []);

    useEffect(() => {
        const flash = setTimeout(() => setShowFlash(false), 500);
        // Safety net: bring the declaration in even if the canvas never reports back.
        const fallback = setTimeout(() => setShowDeclaration(true), FORMATION_TIMING.explodeAt + 1500);
        return () => {
            clearTimeout(flash);
            clearTimeout(fallback);
        };
    }, []);

    return (
        <div
            className={`relative w-full h-screen flex flex-col items-center justify-center overflow-hidden ${overlay ? "" : "bg-black"}`}
        >
            <AnimatePresence>
                {showFlash && (
                    <motion.div
                        initial={{ opacity: overlay ? 0.85 : 1, backgroundColor: "#FFFFFF" }}
                        animate={{ backgroundColor: THEME.colors.primary }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="fixed inset-0 z-[100]"
                    />
                )}
            </AnimatePresence>

            <FireworkEngine formationText={formation} onFormationDone={onFormationDone} transparent={overlay} />

            <LightRays />

            {overlay && showDeclaration && <Scrim position="center" strength={0.9} />}

            <div className="z-10 flex flex-col items-center text-center px-6">
                {showDeclaration && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                        transition={{ duration: 1, delay: formation ? 0.3 : 0.5, ease: "easeOut" }}
                    >
                        <h1 className={`text-5xl md:text-8xl font-black tracking-[0.2em] text-white mb-4 ${overlay ? "text-overlay" : "text-glow-white"}`}>
                            {declaration}
                        </h1>
                        {subtext && (
                            <h2 className="text-2xl md:text-4xl font-bold tracking-[0.4em] text-gold uppercase text-glow-gold">
                                {subtext}
                            </h2>
                        )}

                        {quote && (
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 0.8, y: 0 }}
                                transition={{ duration: 1, delay: 2 }}
                                className="mt-12 mx-auto text-xl md:text-2xl italic font-light max-w-2xl text-white/80"
                            >
                                “{quote}”
                                {quoteReference && (
                                    <span className="mt-3 block text-lg md:text-xl not-italic font-semibold tracking-widest uppercase text-gold">
                                        — {quoteReference}
                                    </span>
                                )}
                            </motion.p>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
};
