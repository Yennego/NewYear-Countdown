"use client";

import React from "react";
import { ParticleField } from "./ParticleField";
import { PropheticTimer } from "./PropheticTimer";
import { Scrim } from "./Scrim";
import { useStageMode } from "@/lib/stageMode";

export const SacredMoment: React.FC = () => {
    const { overlay } = useStageMode();

    return (
        <div
            className={`relative w-full h-screen flex flex-col items-center justify-center overflow-hidden ${overlay ? "" : "bg-black"}`}
        >
            {overlay ? (
                <Scrim position="center" />
            ) : (
                /* Darker particles, focus on the center */
                <div className="absolute inset-0 opacity-20">
                    <ParticleField />
                </div>
            )}

            <div className="z-10 flex flex-col items-center">
                <PropheticTimer />
            </div>
        </div>
    );
};
