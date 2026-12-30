"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { THEME } from "@/themes";

export const ScriptureLoop: React.FC<{ variant?: "center" | "lower" }> = ({ variant = "center" }) => {
    const lower = variant === "lower";
    const [index, setIndex] = useState(0);
    const { scriptures, intervalSeconds } = THEME.waiting;

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((current) => (current + 1) % scriptures.length);
        }, intervalSeconds * 1000);

        return () => clearInterval(interval);
    }, [scriptures.length, intervalSeconds]);

    const scripture = scriptures[index];

    return (
        <div className={lower ? "relative h-56 flex items-end justify-center text-center px-24" : "relative h-64 flex items-center justify-center text-center px-12"}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                    transition={{ duration: 3, ease: "easeInOut" }}
                    className="max-w-4xl"
                >
                    <h2
                        className={
                            lower
                                ? "text-3xl md:text-4xl font-normal leading-snug text-white text-overlay mb-3"
                                : "text-3xl md:text-5xl font-light leading-relaxed text-white text-glow-white mb-6"
                        }
                    >
                        “{scripture.text}”
                    </h2>
                    {scripture.reference && (
                        <p
                            className={
                                lower
                                    ? "text-gold text-lg md:text-xl font-semibold tracking-widest uppercase italic text-overlay"
                                    : "text-gold text-xl md:text-2xl font-medium tracking-widest uppercase italic"
                            }
                        >
                            — {scripture.reference}
                        </p>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
