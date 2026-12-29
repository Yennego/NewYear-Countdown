"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { StageMessage } from "@/lib/stageState";

export const MessageOverlay: React.FC<{ message: StageMessage | null }> = ({ message }) => (
    <AnimatePresence>
        {message?.style === "full" && (
            <motion.div
                key={`full-${message.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 backdrop-blur-md px-16"
            >
                <motion.div
                    initial={{ y: 30, filter: "blur(10px)" }}
                    animate={{ y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="text-center max-w-5xl"
                >
                    <h1 className="text-5xl md:text-7xl font-light leading-tight text-white text-glow-white">
                        {message.title}
                    </h1>
                    {message.subtitle && (
                        <p className="mt-8 text-2xl md:text-3xl tracking-[0.3em] uppercase text-gold text-glow-gold">
                            {message.subtitle}
                        </p>
                    )}
                </motion.div>
            </motion.div>
        )}

        {message?.style === "lower" && (
            <motion.div
                key={`lower-${message.id}`}
                initial={{ opacity: 0, x: -60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="fixed left-16 bottom-36 z-[150] max-w-[60vw]"
            >
                <div className="flex items-stretch gap-5 bg-black/60 backdrop-blur-sm pr-10 py-5">
                    <div className="w-1.5 bg-gold" />
                    <div>
                        <div className="text-3xl md:text-4xl font-semibold text-white">{message.title}</div>
                        {message.subtitle && (
                            <div className="mt-2 text-lg md:text-xl tracking-[0.25em] uppercase text-gold">
                                {message.subtitle}
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        )}
    </AnimatePresence>
);
