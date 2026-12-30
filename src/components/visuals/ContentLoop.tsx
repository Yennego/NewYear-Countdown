"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { THEME } from "@/themes";
import { useCountdownContext } from "@/lib/countdown";
import { useStageState } from "@/lib/stageState";
import { buildPlaylist, playlistPosition, type PlaylistItem } from "@/lib/playlist";

const EYEBROW: Record<string, string> = {
    declaration: "Declare",
    question: "Reflect",
    fact: "Did you know?",
};

/** Smaller type for longer text so a verse always fits. */
function sizeFor(length: number, lower: boolean): string {
    if (lower) return length <= 90 ? "text-4xl" : length <= 160 ? "text-3xl" : "text-2xl";
    return length <= 90 ? "text-5xl" : length <= 160 ? "text-4xl" : "text-3xl";
}

/**
 * The Waiting Room programme: section title cards and slides (scripture, declaration,
 * reflection question, Bible fact). Position comes from the shared programme clock,
 * so the projector, the OBS overlay and the console preview always agree.
 */
export const ContentLoop: React.FC<{ variant?: "center" | "lower" }> = ({ variant = "center" }) => {
    const lower = variant === "lower";
    const { now } = useCountdownContext();
    const { segmentId, segmentAnchor } = useStageState();

    const items = useMemo(() => buildPlaylist(THEME.waiting.segments, segmentId), [segmentId]);
    const pos = playlistPosition(items, now, segmentAnchor);
    if (!pos) return null;
    const { item, index } = pos;

    return (
        <>
            {/* Section label (projector only), so the room always knows where we are */}
            {!lower && item.slide && (
                <div className="absolute top-14 inset-x-0 text-center pointer-events-none">
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={item.segment.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.55 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.2 }}
                            className="text-gold text-sm font-bold tracking-[0.6em] uppercase"
                        >
                            {item.segment.title}
                        </motion.p>
                    </AnimatePresence>
                </div>
            )}

            <div
                className={
                    lower
                        ? "relative h-72 flex items-end justify-center text-center px-24"
                        : "relative h-[60vh] flex items-center justify-center text-center px-16"
                }
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${item.segment.id}-${index}`}
                        initial={{ opacity: 0, scale: lower ? 1 : 1.03, y: lower ? 12 : 0, filter: "blur(8px)" }}
                        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, scale: lower ? 1 : 0.97, filter: "blur(8px)" }}
                        transition={{ duration: 1.2, ease: "easeInOut" }}
                        className="max-w-5xl"
                    >
                        <SlideBody item={item} lower={lower} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </>
    );
};

const SlideBody: React.FC<{ item: PlaylistItem; lower: boolean }> = ({ item, lower }) => {
    const glow = lower ? "text-overlay" : "text-glow-white";
    const { slide, segment } = item;

    // Section title card
    if (!slide) {
        return (
            <div>
                <div className={clsx("mx-auto mb-6 h-px w-24 bg-gold", lower && "mb-4")} />
                <h2
                    className={clsx(
                        "font-semibold uppercase text-white",
                        lower ? "text-4xl tracking-[0.3em] text-overlay" : "text-6xl md:text-7xl tracking-[0.25em] text-glow-white",
                    )}
                >
                    {segment.title}
                </h2>
                {segment.subtitle && (
                    <p
                        className={clsx(
                            "italic font-light text-gold",
                            lower ? "mt-3 text-xl text-overlay" : "mt-8 text-2xl md:text-3xl",
                        )}
                    >
                        {segment.subtitle}
                    </p>
                )}
                <div className={clsx("mx-auto mt-6 h-px w-24 bg-gold", lower && "mt-4")} />
            </div>
        );
    }

    const eyebrow = EYEBROW[slide.kind] ?? (lower ? segment.title : undefined);
    const reference = "reference" in slide ? slide.reference : undefined;
    const size = sizeFor(slide.text.length, lower);

    return (
        <div>
            {eyebrow && (
                <p
                    className={clsx(
                        "font-bold uppercase text-gold tracking-[0.5em]",
                        lower ? "mb-3 text-sm text-overlay" : "mb-8 text-base opacity-80",
                    )}
                >
                    {eyebrow}
                </p>
            )}

            <h2
                className={clsx(
                    size,
                    "text-white",
                    glow,
                    slide.kind === "scripture" && (lower ? "font-normal leading-snug" : "font-light leading-relaxed"),
                    slide.kind === "declaration" && "font-semibold leading-snug",
                    slide.kind === "question" && "italic font-light leading-relaxed",
                    slide.kind === "fact" && "font-normal leading-relaxed",
                )}
            >
                {slide.kind === "scripture" ? `“${slide.text}”` : slide.text}
            </h2>

            {reference && (
                <p
                    className={clsx(
                        "text-gold font-semibold tracking-widest uppercase italic",
                        lower ? "mt-3 text-lg md:text-xl text-overlay" : "mt-6 text-xl md:text-2xl",
                    )}
                >
                    — {reference}
                </p>
            )}

            {slide.kind === "question" && !lower && (
                <p className="mt-10 text-sm tracking-[0.4em] uppercase text-white/40">Take a quiet moment</p>
            )}
        </div>
    );
};
