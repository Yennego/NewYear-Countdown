"use client";

import React from "react";
import { ParticleField } from "./ParticleField";
import { ContentLoop } from "./ContentLoop";
import { Scrim } from "./Scrim";
import { useStageMode } from "@/lib/stageMode";

export const WaitingRoom: React.FC = () => {
    const { overlay } = useStageMode();

    if (overlay) {
        return (
            <div className="relative w-full h-screen overflow-hidden">
                <Scrim position="bottom" />
                <div className="absolute inset-x-0 bottom-[7%] z-10">
                    <ContentLoop variant="lower" />
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center cinematic-bg overflow-hidden">
            <ParticleField />

            <div className="z-10 w-full">
                <ContentLoop />
            </div>
        </div>
    );
};
