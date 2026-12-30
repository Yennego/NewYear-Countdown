"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { THEME } from "@/themes";
import { SETTINGS } from "@/config/settings";
import { useCountdownContext } from "@/lib/countdown";

/** `compact` = digits only (no ring), for the OBS overlay. */
export const CountdownRadial: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
    const { secondsLeft } = useCountdownContext();
    const remaining = Math.max(0, secondsLeft);

    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;

    // Ring fills across the countdown window (e.g. the final hour).
    const windowSeconds = SETTINGS.timing.awakeningMinutes * 60;
    const progress = Math.min(1, Math.max(0, 1 - remaining / windowSeconds));

    // Pulse whenever the displayed minute changes (not on first appearance).
    const totalMinutes = Math.floor(remaining / 60);
    const [initialMinutes] = useState(totalMinutes);
    const pulse = totalMinutes !== initialMinutes && remaining > 0;
    const strong = totalMinutes < 5;

    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - progress * circumference;

    if (compact) {
        return (
            <div className="relative flex items-center">
                {pulse && (
                    <motion.div
                        key={totalMinutes}
                        className="pointer-events-none absolute -inset-x-16 -inset-y-6 rounded-full"
                        style={{ background: `radial-gradient(ellipse, ${THEME.colors.primary}44 0%, transparent 70%)` }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, strong ? 1 : 0.7, 0] }}
                        transition={{ duration: 2.4, ease: "easeOut", times: [0, 0.25, 1] }}
                    />
                )}
                <div className="relative flex gap-4 text-overlay">
                    <TimeUnit value={hours} label="HRS" overlay />
                    <span className="text-4xl text-white/40 mt-2">:</span>
                    <TimeUnit value={minutes} label="MIN" overlay />
                    <span className="text-4xl text-white/40 mt-2">:</span>
                    <TimeUnit value={seconds} label="SEC" overlay />
                </div>
            </div>
        );
    }

    return (
        <div className="relative flex items-center justify-center">
            {/* Minute pulse: a soft bloom and a ripple leaving the ring. Keyed by minute, so each
                change remounts and replays; both layers end fully transparent. */}
            {pulse && (
                <React.Fragment key={totalMinutes}>
                    <motion.div
                        className="pointer-events-none absolute left-1/2 top-1/2 -ml-[200px] -mt-[200px] h-[400px] w-[400px] rounded-full"
                        style={{ background: `radial-gradient(circle, ${THEME.colors.primary}55 0%, transparent 65%)` }}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: [0, strong ? 1 : 0.7, 0], scale: [0.7, 1.05, 1.15] }}
                        transition={{ duration: 2.4, ease: "easeOut", times: [0, 0.25, 1] }}
                    />
                    <motion.div
                        className="pointer-events-none absolute left-1/2 top-1/2 -ml-[120px] -mt-[120px] h-[240px] w-[240px] rounded-full border-2 border-gold"
                        style={{ boxShadow: `0 0 24px ${THEME.colors.primary}` }}
                        initial={{ opacity: strong ? 0.9 : 0.6, scale: 1 }}
                        animate={{ opacity: 0, scale: strong ? 1.9 : 1.6 }}
                        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
                    />
                </React.Fragment>
            )}

            {/* Radial Progress */}
            <svg className="w-[300px] h-[300px] -rotate-90">
                <circle
                    cx="150"
                    cy="150"
                    r={radius}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="4"
                    fill="transparent"
                />
                <motion.circle
                    cx="150"
                    cy="150"
                    r={radius}
                    stroke={THEME.colors.primary}
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={false}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: "linear" }}
                    strokeLinecap="round"
                />
            </svg>

            {/* Timer Text */}
            <div className="absolute flex flex-col items-center">
                <div className="flex gap-4">
                    <TimeUnit value={hours} label="HRS" />
                    <span className="text-4xl text-white/20 mt-2">:</span>
                    <TimeUnit value={minutes} label="MIN" />
                    <span className="text-4xl text-white/20 mt-2">:</span>
                    <TimeUnit value={seconds} label="SEC" />
                </div>
            </div>
        </div>
    );
};

const TimeUnit: React.FC<{ value: number; label: string; overlay?: boolean }> = ({ value, label, overlay }) => (
    <div className="flex flex-col items-center min-w-[60px]">
        <motion.span
            key={value}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={
                overlay
                    ? "text-5xl md:text-6xl font-normal tracking-tighter text-white tabular-nums text-overlay"
                    : "text-5xl md:text-6xl font-light tracking-tighter text-white tabular-nums text-glow-white"
            }
        >
            {value.toString().padStart(2, "0")}
        </motion.span>
        <span className={`text-[10px] tracking-[0.3em] text-gold mt-2 font-bold ${overlay ? "opacity-90" : "opacity-60"}`}>
            {label}
        </span>
    </div>
);
