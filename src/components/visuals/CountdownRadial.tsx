"use client";

import React from "react";
import { motion } from "framer-motion";
import { THEME } from "@/themes";
import { SETTINGS } from "@/config/settings";
import { useCountdownContext } from "@/lib/countdown";

export const CountdownRadial: React.FC = () => {
    const { secondsLeft } = useCountdownContext();
    const remaining = Math.max(0, secondsLeft);

    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;

    // Ring fills across the countdown window (e.g. the final hour).
    const windowSeconds = SETTINGS.timing.awakeningMinutes * 60;
    const progress = Math.min(1, Math.max(0, 1 - remaining / windowSeconds));

    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - progress * circumference;

    return (
        <div className="relative flex items-center justify-center">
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

const TimeUnit: React.FC<{ value: number; label: string }> = ({ value, label }) => (
    <div className="flex flex-col items-center min-w-[60px]">
        <motion.span
            key={value}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl md:text-6xl font-light tracking-tighter text-white tabular-nums text-glow-white"
        >
            {value.toString().padStart(2, "0")}
        </motion.span>
        <span className="text-[10px] tracking-[0.3em] text-gold mt-2 font-bold opacity-60">
            {label}
        </span>
    </div>
);
