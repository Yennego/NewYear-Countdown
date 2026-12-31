"use client";

import React, { useEffect, useRef } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { AnimatePresence, motion } from "framer-motion";
import { THEME } from "@/themes";
import { useStageState, updateStage } from "@/lib/stageState";
import { CountdownProvider, useCountdown } from "@/lib/countdown";
import { rehearsalFromTime } from "@/lib/clock";
import { PHASES, type Phase } from "@/lib/timeline";
import { WaitingRoom } from "@/components/visuals/WaitingRoom";
import { AwakeningRoom } from "@/components/visuals/AwakeningRoom";
import { SacredMoment } from "@/components/visuals/SacredMoment";
import { MidnightMoment } from "@/components/visuals/MidnightMoment";
import { PrayerRoom } from "@/components/visuals/PrayerRoom";
import { Watermark } from "@/components/visuals/Watermark";
import { MessageOverlay } from "./MessageOverlay";
import { SundayStage } from "@/components/sunday/SundayStage";
import { CHURCH } from "@/config/church";
import { CHROMA_GREEN, StageModeProvider } from "@/lib/stageMode";

/** Current show, read at keypress time (the key handler is registered once). */
function readShow(): "watchnight" | "sunday" {
    try {
        return JSON.parse(localStorage.getItem("watchnight:stage:v1") || "{}").show ?? "watchnight";
    } catch {
        return "watchnight";
    }
}

const PHASE_VIEWS: Record<Phase, React.FC> = {
    waiting: WaitingRoom,
    awakening: AwakeningRoom,
    sacred: SacredMoment,
    midnight: MidnightMoment,
    prayer: PrayerRoom,
};

/**
 * The projector output. Reads the shared stage state (written by the control console
 * or the keyboard) and the programme clock, and renders the right phase.
 *
 * `preview` = embedded in the console: no keyboard shortcuts, no URL handling.
 * `overlay` = transparent output for OBS (`chroma` = on green instead of transparent).
 */
export const Stage: React.FC<{ preview?: boolean; overlay?: boolean; chroma?: boolean }> = ({
    preview = false,
    overlay = false,
    chroma = false,
}) => {
    const mounted = useIsClient();
    const state = useStageState();
    const countdown = useCountdown(state);
    const phase: Phase = state.mode === "auto" ? countdown.autoPhase : state.manualPhase;

    // Reload when the console asks (e.g. after an update was deployed).
    const initialReloadToken = useRef<number | null>(null);
    useEffect(() => {
        if (!mounted) return;
        if (initialReloadToken.current === null) {
            initialReloadToken.current = state.reloadToken;
        } else if (state.reloadToken !== initialReloadToken.current) {
            window.location.reload();
        }
    }, [mounted, state.reloadToken]);

    // Overlay: make the whole page transparent (or chroma green) so OBS can composite it.
    const background = overlay ? (chroma ? CHROMA_GREEN : "transparent") : "#000000";
    useEffect(() => {
        if (!overlay) return;
        document.documentElement.style.background = background;
        document.body.style.background = background;
    }, [overlay, background]);

    // ?sim=23:58:30 starts a rehearsal clock (handy for quick tests without the console).
    useEffect(() => {
        if (preview) return;
        const sim = new URLSearchParams(window.location.search).get("sim");
        if (!sim) return;
        const rehearsal = rehearsalFromTime(sim);
        if (rehearsal) updateStage({ rehearsal, mode: "auto" });
    }, [preview]);

    // Keyboard shortcuts on the projector window.
    useEffect(() => {
        if (preview) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const byKey = PHASES.find((p) => p.key === e.key);
            // Phase keys belong to the Watchnight show only.
            if (byKey && readShow() === "watchnight") {
                updateStage({ mode: "manual", manualPhase: byKey.id });
                return;
            }
            switch (e.key.toLowerCase()) {
                case "a":
                    if (readShow() === "watchnight") updateStage({ mode: "auto" });
                    break;
                case "b":
                    updateStage((s) => ({ blackout: !s.blackout }));
                    break;
                case "w":
                    updateStage((s) => ({ showWatermark: !s.showWatermark }));
                    break;
                case "escape":
                    updateStage({ message: null });
                    break;
                case "f":
                    if (document.fullscreenElement) document.exitFullscreen();
                    else document.documentElement.requestFullscreen().catch(() => {});
                    break;
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [preview]);

    if (!mounted) return <main className="stage h-screen w-full" style={{ background }} />;

    const View = PHASE_VIEWS[phase];
    const sunday = state.show === "sunday";
    const cueKind = state.sunday.cue.kind;
    // Over the camera there is one lower third: a speaker/message card takes it from the show's content.
    const lowerMessage = overlay && state.message?.style === "lower";
    const yieldLowerThird = sunday
        ? lowerMessage && cueKind !== "blank" && cueKind !== "logo"
        : lowerMessage && (phase === "waiting" || phase === "awakening" || phase === "prayer");
    // On the projector the Sunday logo/countdown screens already show the logo.
    const showWatermark =
        state.showWatermark && !(sunday && !overlay && (cueKind === "logo" || cueKind === "countdown" || cueKind === "blank"));

    return (
        <StageModeProvider value={{ overlay, chroma }}>
            <CountdownProvider value={countdown}>
                <main
                    className="stage relative h-screen w-full overflow-hidden text-white font-sans"
                    style={{ "--gold": THEME.colors.primary, background } as React.CSSProperties}
                    onDoubleClick={() => {
                        if (preview) return;
                        if (document.fullscreenElement) document.exitFullscreen();
                        else document.documentElement.requestFullscreen().catch(() => {});
                    }}
                >
                    {/* In overlay mode "blackout" means: show nothing over the camera. */}
                    <motion.div
                        className="absolute inset-0"
                        animate={{ opacity: overlay && state.blackout ? 0 : 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        {sunday ? (
                            <SundayStage hidden={yieldLowerThird} />
                        ) : (
                        /* Phases cross-fade; midnight cuts in instantly so the flash lands on 00:00:00. */
                        <AnimatePresence initial={false}>
                            <motion.div
                                key={phase}
                                className="absolute inset-0"
                                initial={{ opacity: phase === "midnight" ? 1 : 0 }}
                                animate={{ opacity: yieldLowerThird ? 0 : 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: phase === "midnight" ? 0 : 1.2, ease: "easeInOut" }}
                            >
                                <View />
                            </motion.div>
                        </AnimatePresence>
                        )}

                        {showWatermark &&
                            (sunday ? (
                                <Watermark
                                    name={CHURCH.name}
                                    caption={CHURCH.yearTheme || CHURCH.tagline}
                                    logo={CHURCH.logo}
                                    logoPlate={CHURCH.logoPlate}
                                />
                            ) : (
                                // The year theme is unveiled at midnight (with the banner): until the
                                // Prayer screen the watermark shows only the logo and service name.
                                <Watermark name={phase === "prayer" ? THEME.name : ""} />
                            ))}

                        <MessageOverlay message={state.message} />
                    </motion.div>

                    <AnimatePresence>
                        {state.blackout && !overlay && (
                            <motion.div
                                key="blackout"
                                className="fixed inset-0 z-[200] bg-black"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.8 }}
                            />
                        )}
                    </AnimatePresence>
                </main>
            </CountdownProvider>
        </StageModeProvider>
    );
};
