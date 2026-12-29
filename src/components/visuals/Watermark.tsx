"use client";

import React, { useState } from "react";
import { THEME, SERVICE_YEAR } from "@/themes";

export const Watermark: React.FC = () => {
    const [logoFailed, setLogoFailed] = useState(false);
    const showLogo = !!THEME.logo && !logoFailed;

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 opacity-20 pointer-events-none z-50">
            <div className="flex flex-col items-center">
                {showLogo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={THEME.logo}
                        alt=""
                        className="h-12 w-auto mb-2 object-contain"
                        onError={() => setLogoFailed(true)}
                    />
                )}
                <div className="text-2xl font-bold tracking-[0.5em] text-white uppercase italic">
                    {THEME.name}
                </div>
                <div className="h-[1px] w-full bg-gold mt-2" />
                <div className="text-sm font-light tracking-[0.3em] text-gold mt-1">
                    WATCHNIGHT {SERVICE_YEAR}
                </div>
            </div>
        </div>
    );
};
