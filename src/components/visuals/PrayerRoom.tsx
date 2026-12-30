"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EmberField } from "./EmberField";
import { Scrim } from "./Scrim";
import { THEME } from "@/themes";
import { useStageMode } from "@/lib/stageMode";

export const PrayerRoom: React.FC = () => {
    const { overlay } = useStageMode();
    return overlay ? <PrayerOverlay /> : <PrayerProjector />;
};

const PrayerProjector: React.FC = () => {
    const { declarations, footer } = THEME.prayer;
    const many = declarations.length > 4;

    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center bg-[#050000] overflow-hidden">
            <EmberField />

            <div className="z-10 flex flex-col items-center text-center max-w-4xl px-8">
                <div className={many ? "space-y-5" : "space-y-8"}>
                    {declarations.map((d, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.5, delay: i * 0.8 }}
                        >
                            <h2
                                className={`${many ? "text-3xl md:text-4xl" : "text-3xl md:text-5xl"} font-light tracking-wide text-white/90`}
                            >
                                {d.text}
                            </h2>
                            {d.reference && (
                                <p className="mt-1 text-sm md:text-base tracking-[0.3em] uppercase text-gold/70">{d.reference}</p>
                            )}
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ duration: 2, delay: declarations.length * 0.8 + 1.5 }}
                    className={`${many ? "mt-12" : "mt-20"} pt-8 border-t border-gold/30 w-full`}
                >
                    <p className="text-gold tracking-[0.5em] uppercase font-bold text-sm">
                        {footer}
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

/** Over the camera: one declaration at a time in the lower third, so the speaker stays visible. */
const PrayerOverlay: React.FC = () => {
    const { declarations, footer } = THEME.prayer;
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const id = setInterval(() => setIndex((i) => (i + 1) % declarations.length), 7000);
        return () => clearInterval(id);
    }, [declarations.length]);

    return (
        <div className="relative w-full h-screen overflow-hidden">
            <Scrim position="bottom" />
            <div className="absolute inset-x-0 bottom-[8%] z-10 flex flex-col items-center text-center px-24">
                <div className="h-28 flex items-end">
                    <AnimatePresence mode="wait">
                        <motion.h2
                            key={index}
                            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                            transition={{ duration: 1 }}
                            className="text-4xl md:text-5xl font-normal text-white text-overlay"
                        >
                            {declarations[index].text}
                            {declarations[index].reference && (
                                <span className="mt-2 block text-lg tracking-[0.3em] uppercase text-gold font-semibold">
                                    {declarations[index].reference}
                                </span>
                            )}
                        </motion.h2>
                    </AnimatePresence>
                </div>
                <p className="mt-5 text-gold tracking-[0.45em] uppercase font-bold text-sm text-overlay">{footer}</p>
            </div>
        </div>
    );
};
