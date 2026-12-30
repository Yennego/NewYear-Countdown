"use client";

import React from "react";
import { ParticleField } from "./ParticleField";
import { CountdownRadial } from "./CountdownRadial";
import { Scrim } from "./Scrim";
import { THEME } from "@/themes";
import { useStageMode } from "@/lib/stageMode";

export const AwakeningRoom: React.FC = () => {
    const { overlay } = useStageMode();

    if (overlay) {
        return (
            <div className="relative w-full h-screen overflow-hidden">
                <Scrim position="bottom" strength={0.85} />
                <div className="absolute inset-x-0 bottom-[8%] z-10 flex flex-col items-center gap-3">
                    <h3 className="text-gold tracking-[0.5em] uppercase text-sm font-bold text-overlay">
                        {THEME.awakening.label}
                    </h3>
                    <CountdownRadial compact />
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center cinematic-bg overflow-hidden">
            <ParticleField />

            <div className="z-10 flex flex-col items-center gap-12">
                <h3 className="text-gold tracking-[0.5em] uppercase text-sm font-bold opacity-80 animate-pulse">
                    {THEME.awakening.label}
                </h3>

                <CountdownRadial />
            </div>
        </div>
    );
};
