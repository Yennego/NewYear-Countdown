"use client";

import React, { useState } from "react";
import { THEME, SERVICE_YEAR } from "@/themes";
import { useStageMode } from "@/lib/stageMode";

interface WatermarkProps {
    /** Main line (defaults to the Watchnight theme name). */
    name?: string;
    /** Small gold line (defaults to "WATCHNIGHT <year>"). */
    caption?: string;
    logo?: string;
    logoPlate?: boolean;
}

export const Watermark: React.FC<WatermarkProps> = ({
    name = THEME.name,
    caption = `WATCHNIGHT ${SERVICE_YEAR}`,
    logo: logoSrc = THEME.logo,
    logoPlate = THEME.logoPlate,
}) => {
    const { overlay, chroma } = useStageMode();
    const [logoFailed, setLogoFailed] = useState(false);
    const showLogo = !!logoSrc && !logoFailed;

    const img = showLogo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={logoSrc}
            alt=""
            className={overlay ? "h-16 w-auto object-contain" : "h-14 w-auto object-contain"}
            onError={() => setLogoFailed(true)}
        />
    );
    const logo =
        img &&
        (logoPlate ? (
            <span className={`inline-flex rounded-xl bg-white p-1.5 shadow-lg ${overlay ? "" : "mb-2"}`}>{img}</span>
        ) : (
            <span className={overlay ? "" : "mb-2"}>{img}</span>
        ));

    if (overlay) {
        // Corner "bug" for the livestream: top-left, out of the way of lower thirds.
        return (
            <>
                {!chroma && (
                    <div
                        className="fixed left-0 top-0 z-40 h-56 w-[36rem] pointer-events-none"
                        style={{
                            background:
                                "radial-gradient(ellipse at 0% 0%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 40%, transparent 70%)",
                        }}
                    />
                )}
                <div className="fixed top-10 left-12 z-50 pointer-events-none flex items-center gap-4 opacity-90 text-overlay">
                    {logo}
                    <div>
                        {name && <div className="text-lg font-bold tracking-[0.35em] text-white uppercase">{name}</div>}
                        {caption && (
                            <div className="text-xs font-semibold tracking-[0.3em] text-gold mt-0.5 uppercase">{caption}</div>
                        )}
                    </div>
                </div>
            </>
        );
    }

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 opacity-20 pointer-events-none z-50">
            <div className="flex flex-col items-center">
                {logo}
                {name && (
                    <>
                        <div className="text-2xl font-bold tracking-[0.5em] text-white uppercase italic">
                            {name}
                        </div>
                        <div className="h-[1px] w-full bg-gold mt-2" />
                    </>
                )}
                {caption && (
                    <div className="text-sm font-light tracking-[0.3em] text-gold mt-1 uppercase">{caption}</div>
                )}
            </div>
        </div>
    );
};
