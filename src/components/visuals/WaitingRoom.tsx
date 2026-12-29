"use client";

import React from "react";
import { ParticleField } from "./ParticleField";
import { ScriptureLoop } from "./ScriptureLoop";

export const WaitingRoom: React.FC = () => {
    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center cinematic-bg overflow-hidden">
            <ParticleField />

            <div className="z-10 w-full">
                <ScriptureLoop />
            </div>
        </div>
    );
};
