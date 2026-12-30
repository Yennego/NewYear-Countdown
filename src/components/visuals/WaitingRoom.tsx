"use client";

import React from "react";
import { ParticleField } from "./ParticleField";
import { ScriptureLoop } from "./ScriptureLoop";
import { Scrim } from "./Scrim";
import { useStageMode } from "@/lib/stageMode";

export const WaitingRoom: React.FC = () => {
    const { overlay } = useStageMode();

    if (overlay) {
        return (
            <div className="relative w-full h-screen overflow-hidden">
                <Scrim position="bottom" />
                <div className="absolute inset-x-0 bottom-[7%] z-10">
                    <ScriptureLoop variant="lower" />
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center cinematic-bg overflow-hidden">
            <ParticleField />

            <div className="z-10 w-full">
                <ScriptureLoop />
            </div>
        </div>
    );
};
