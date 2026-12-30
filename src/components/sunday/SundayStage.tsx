"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { CHURCH } from "@/config/church";
import { useStageState, type SundayCue, type CueVerse } from "@/lib/stageState";
import { useStageMode } from "@/lib/stageMode";
import { useCountdownContext } from "@/lib/countdown";
import { ParticleField } from "@/components/visuals/ParticleField";
import { Scrim } from "@/components/visuals/Scrim";

/**
 * The Sunday show. Purely displays the current cue sent by the console:
 * logo, pre-service countdown, sermon title, scripture, sermon point or a text slide.
 * Projector: full-screen designs. Overlay (OBS): lower thirds over the camera.
 */
export const SundayStage: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
    const { sunday } = useStageState();
    const { overlay } = useStageMode();
    const cue = sunday.cue;

    return (
        <div className={clsx("absolute inset-0", !overlay && "cinematic-bg")}>
            {!overlay && cue.kind !== "blank" && (
                <div className="absolute inset-0 opacity-40">
                    <ParticleField />
                </div>
            )}
            {!overlay && cue.kind === "blank" && <div className="absolute inset-0 bg-black" />}

            <motion.div
                className="absolute inset-0"
                animate={{ opacity: hidden ? 0 : 1 }}
                transition={{ duration: 0.6 }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={cue.id}
                        className="absolute inset-0"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: "easeInOut" }}
                    >
                        <CueView cue={cue} />
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

const CueView: React.FC<{ cue: SundayCue }> = ({ cue }) => {
    switch (cue.kind) {
        case "logo":
            return <LogoScreen />;
        case "countdown":
            return <CountdownScreen />;
        case "title":
            return <TitleScreen cue={cue} />;
        case "scripture":
            return <ScriptureScreen cue={cue} />;
        case "point":
            return <PointScreen cue={cue} />;
        case "text":
            return <TextScreen cue={cue} />;
        case "blank":
            return null;
    }
};

/* ---------- layout helpers ---------- */

/** Projector: centred column. Overlay: lower third with a scrim. */
const Frame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    const { overlay } = useStageMode();
    if (overlay) {
        return (
            <div className="relative h-full w-full">
                <Scrim position="bottom" />
                <div className={clsx("absolute inset-x-0 bottom-[7%] z-10 px-24 text-center", className)}>{children}</div>
            </div>
        );
    }
    return (
        <div className={clsx("relative z-10 flex h-full w-full flex-col items-center justify-center px-24 text-center", className)}>
            {children}
        </div>
    );
};

const Logo: React.FC<{ className?: string }> = ({ className }) => (
    <span className={clsx("inline-flex", CHURCH.logoPlate && "rounded-2xl bg-white p-2 shadow-2xl")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={CHURCH.logo} alt={CHURCH.name} className={clsx("w-auto object-contain", className)} />
    </span>
);

function fitText(length: number, overlay: boolean): string {
    if (overlay) return length <= 120 ? "text-4xl" : length <= 220 ? "text-3xl" : "text-2xl";
    return length <= 120 ? "text-6xl" : length <= 220 ? "text-5xl" : length <= 340 ? "text-4xl" : "text-3xl";
}

const glowFor = (overlay: boolean) => (overlay ? "text-overlay" : "text-glow-white");

/* ---------- screens ---------- */

const LogoScreen: React.FC = () => {
    const { overlay } = useStageMode();
    if (overlay) return null; // the corner badge is enough over the camera
    return (
        <Frame>
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2 }}>
                <Logo className="h-64" />
            </motion.div>
            <h1 className="mt-12 text-5xl font-semibold uppercase tracking-[0.25em] text-white text-glow-white">{CHURCH.name}</h1>
            <p className="mt-5 text-2xl italic font-light text-gold">{CHURCH.yearTheme || CHURCH.tagline}</p>
        </Frame>
    );
};

function serviceTarget(now: number, hhmm: string): number {
    const [h, m] = hhmm.split(":").map(Number);
    const d = new Date(now);
    d.setHours(h || 0, m || 0, 0, 0);
    return d.getTime();
}

function formatRemaining(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const mmss = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return h > 0 ? `${h}:${mmss}` : mmss;
}

const CountdownScreen: React.FC = () => {
    const { overlay } = useStageMode();
    const { now } = useCountdownContext();
    const { sunday } = useStageState();
    const remaining = Math.max(0, Math.ceil((serviceTarget(now, sunday.serviceStart) - now) / 1000));
    const started = remaining === 0;

    const list = sunday.announcements;
    const index = list.length ? Math.floor(now / 1000 / CHURCH.sunday.announcementSeconds) % list.length : -1;
    const announcement = index >= 0 ? list[index] : null;

    if (overlay) {
        return (
            <Frame>
                {announcement && !started && (
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={index}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8 }}
                            className="mb-4 text-2xl text-white text-overlay"
                        >
                            {announcement.title}
                            {announcement.body && <span className="text-white/75"> — {announcement.body}</span>}
                        </motion.p>
                    </AnimatePresence>
                )}
                <p className="text-sm font-bold uppercase tracking-[0.5em] text-gold text-overlay">
                    {started ? CHURCH.name : "Service begins in"}
                </p>
                <p className="mt-2 text-6xl font-normal tabular-nums text-white text-overlay">
                    {started ? CHURCH.sunday.welcome : formatRemaining(remaining)}
                </p>
            </Frame>
        );
    }

    return (
        <Frame>
            <Logo className="h-28" />
            <p className="mt-12 text-lg font-bold uppercase tracking-[0.6em] text-gold">
                {started ? CHURCH.name : "Service begins in"}
            </p>
            <p
                className={clsx(
                    "mt-4 font-light text-white text-glow-white",
                    started ? "text-7xl" : "text-[10rem] leading-none tabular-nums tracking-tight",
                )}
            >
                {started ? CHURCH.sunday.welcome : formatRemaining(remaining)}
            </p>
            <div className="mt-16 h-32 max-w-4xl">
                <AnimatePresence mode="wait">
                    {announcement && (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.9 }}
                        >
                            <p className="text-3xl font-semibold text-white">{announcement.title}</p>
                            {announcement.body && <p className="mt-3 text-2xl font-light text-white/75">{announcement.body}</p>}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </Frame>
    );
};

const TitleScreen: React.FC<{ cue: Extract<SundayCue, { kind: "title" }> }> = ({ cue }) => {
    const { overlay } = useStageMode();
    const byline = [cue.preacher, cue.reference].filter(Boolean).join("  ·  ");

    if (overlay) {
        return (
            <Frame>
                {cue.series && (
                    <p className="text-sm font-bold uppercase tracking-[0.5em] text-gold text-overlay">{cue.series}</p>
                )}
                <h1 className="mt-2 text-5xl font-semibold text-white text-overlay">{cue.title}</h1>
                {byline && <p className="mt-3 text-xl tracking-[0.2em] uppercase text-white/85 text-overlay">{byline}</p>}
            </Frame>
        );
    }

    return (
        <Frame>
            {cue.series && <p className="text-xl font-bold uppercase tracking-[0.6em] text-gold">{cue.series}</p>}
            <motion.h1
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.1, ease: "easeOut" }}
                className="mt-8 max-w-6xl text-7xl md:text-8xl font-semibold leading-tight text-white text-glow-white"
            >
                {cue.title}
            </motion.h1>
            <div className="mt-10 h-px w-32 bg-gold" />
            {cue.preacher && <p className="mt-8 text-3xl font-light text-white/90">{cue.preacher}</p>}
            {cue.reference && (
                <p className="mt-4 text-2xl font-semibold uppercase italic tracking-widest text-gold">{cue.reference}</p>
            )}
        </Frame>
    );
};

const VerseText: React.FC<{ verses: CueVerse[] }> = ({ verses }) => (
    <>
        {verses.map((v, i) => (
            <React.Fragment key={`${v.chapter}:${v.verse}`}>
                {verses.length > 1 && (
                    <sup className="mr-1 align-super text-[0.45em] font-semibold text-gold">{v.verse}</sup>
                )}
                {v.text}
                {i < verses.length - 1 ? " " : ""}
            </React.Fragment>
        ))}
    </>
);

const ScriptureScreen: React.FC<{ cue: Extract<SundayCue, { kind: "scripture" }> }> = ({ cue }) => {
    const { overlay } = useStageMode();
    const length = cue.verses.reduce((n, v) => n + v.text.length, 0);
    const ref = (
        <>
            {cue.reference}
            <span className="ml-3 text-[0.7em] tracking-[0.3em] opacity-70">{cue.translation}</span>
            {cue.part && <span className="ml-3 text-[0.7em] tracking-[0.2em] opacity-60">({cue.part})</span>}
        </>
    );

    if (overlay) {
        return (
            <Frame>
                <p className={clsx(fitText(length, true), "font-normal leading-snug text-white text-overlay")}>
                    <VerseText verses={cue.verses} />
                </p>
                <p className="mt-4 text-xl font-semibold uppercase italic tracking-widest text-gold text-overlay">{ref}</p>
            </Frame>
        );
    }

    return (
        <Frame>
            <p className="mb-10 text-2xl font-semibold uppercase italic tracking-widest text-gold">{ref}</p>
            <p className={clsx(fitText(length, false), "max-w-6xl font-light leading-snug text-white", glowFor(false))}>
                <VerseText verses={cue.verses} />
            </p>
        </Frame>
    );
};

const PointScreen: React.FC<{ cue: Extract<SundayCue, { kind: "point" }> }> = ({ cue }) => {
    const { overlay } = useStageMode();
    return (
        <Frame>
            {cue.label && (
                <p
                    className={clsx(
                        "font-bold uppercase tracking-[0.5em] text-gold",
                        overlay ? "text-sm text-overlay" : "mb-8 text-xl",
                    )}
                >
                    {cue.label}
                </p>
            )}
            <h2
                className={clsx(
                    fitText(cue.text.length, overlay),
                    "max-w-6xl font-semibold leading-tight text-white",
                    overlay ? "mt-2 text-overlay" : "text-glow-white",
                )}
            >
                {cue.text}
            </h2>
            {cue.reference && (
                <p
                    className={clsx(
                        "font-semibold uppercase italic tracking-widest text-gold",
                        overlay ? "mt-3 text-lg text-overlay" : "mt-8 text-2xl",
                    )}
                >
                    {cue.reference}
                </p>
            )}
        </Frame>
    );
};

const TextScreen: React.FC<{ cue: Extract<SundayCue, { kind: "text" }> }> = ({ cue }) => {
    const { overlay } = useStageMode();
    return (
        <Frame>
            <h2
                className={clsx(
                    "font-semibold text-white",
                    overlay ? "text-4xl text-overlay" : "max-w-6xl text-6xl leading-tight text-glow-white",
                )}
            >
                {cue.title}
            </h2>
            {cue.body && (
                <p className={clsx("font-light text-white/85", overlay ? "mt-3 text-2xl text-overlay" : "mt-8 max-w-5xl text-3xl")}>
                    {cue.body}
                </p>
            )}
        </Frame>
    );
};
