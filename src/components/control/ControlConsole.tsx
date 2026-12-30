"use client";

import React, { useEffect, useRef, useState } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { clsx } from "clsx";
import { THEME, SERVICE_YEAR } from "@/themes";
import { SETTINGS } from "@/config/settings";
import { useStageState, updateStage, type StageMessage } from "@/lib/stageState";
import { useCountdown } from "@/lib/countdown";
import { formatClock, formatDuration, isRehearsalActive, rehearsalFromTime } from "@/lib/clock";
import { PHASES } from "@/lib/timeline";
import { anchorForIndex, buildPlaylist, playlistPosition } from "@/lib/playlist";

const STAGE_URL = "/stage/";

export const ControlConsole: React.FC = () => {
    const mounted = useIsClient();

    const state = useStageState();
    const { secondsLeft, autoPhase, now } = useCountdown(state);
    const livePhase = state.mode === "auto" ? autoPhase : state.manualPhase;
    const rehearsing = isRehearsalActive(state.rehearsal);

    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [style, setStyle] = useState<StageMessage["style"]>("lower");
    const [rehearsalTime, setRehearsalTime] = useState("23:58:30");
    const [rehearsalError, setRehearsalError] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [previewKind, setPreviewKind] = useState<"projector" | "overlay">("projector");

    if (!mounted) return <main className="min-h-screen bg-neutral-950" />;

    const openStage = () => {
        window.open(STAGE_URL, "watchnight-stage", "popup,width=1280,height=720");
    };

    const showMessage = () => {
        if (!title.trim()) return;
        updateStage({
            message: { id: Date.now(), title: title.trim(), subtitle: subtitle.trim() || undefined, style },
        });
    };

    const startRehearsal = () => {
        const rehearsal = rehearsalFromTime(rehearsalTime);
        setRehearsalError(!rehearsal);
        if (rehearsal) updateStage({ rehearsal, mode: "auto", blackout: false });
    };

    const presets = [
        ...(THEME.messagePresets ?? []),
        ...THEME.prayer.declarations.map((d) => ({ title: d.text, subtitle: d.reference })),
    ];

    // Waiting Room programme (same calculation as the stage, so this shows what is on screen)
    const playlist = buildPlaylist(THEME.waiting.segments, state.segmentId);
    const pos = playlistPosition(playlist, now, state.segmentAnchor);
    const jumpTo = (index: number) => pos && updateStage({ segmentAnchor: anchorForIndex(pos, index, now) });

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 font-sans p-6">
            {/* Header */}
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-800 pb-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-gold">Watchnight {SERVICE_YEAR} · Control</p>
                    <h1 className="text-2xl font-semibold">{THEME.name || "Watchnight"}</h1>
                </div>
                <div className="flex items-end gap-8 tabular-nums">
                    <Stat label={rehearsing ? "Rehearsal clock" : "Programme clock"} value={formatClock(now)} warn={rehearsing} />
                    <Stat label={secondsLeft > 0 ? "To midnight" : "Since midnight"} value={formatDuration(secondsLeft)} />
                    <Stat label="On screen" value={PHASES.find((p) => p.id === livePhase)?.label ?? livePhase} />
                </div>
                <button onClick={openStage} className={btn("primary")}>
                    Open stage window ↗
                </button>
            </header>

            {/* Warnings */}
            <div className="mt-4 space-y-2">
                {rehearsing && (
                    <Banner tone="red">
                        REHEARSAL CLOCK ACTIVE — the stage is NOT showing real time.
                        <button onClick={() => updateStage({ rehearsal: null })} className="ml-3 underline">
                            Return to real time
                        </button>
                    </Banner>
                )}
                {state.mode === "manual" && (
                    <Banner tone="amber">
                        Manual override — the timeline will not change phases on its own.
                        <button onClick={() => updateStage({ mode: "auto" })} className="ml-3 underline">
                            Back to automatic
                        </button>
                    </Banner>
                )}
                {state.blackout && <Banner tone="amber">Projector is blacked out.</Banner>}
                {THEME.draft && (
                    <Banner tone="neutral">
                        The {THEME.year} theme still has placeholder text (src/themes/{THEME.year}.ts).
                    </Banner>
                )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Phases */}
                <Panel title="Phase">
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => updateStage({ mode: "auto" })}
                            className={btn(state.mode === "auto" ? "active" : "default")}
                        >
                            Automatic (follow the clock)
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                        {PHASES.map((p) => (
                            <button
                                key={p.id}
                                onClick={() => updateStage({ mode: "manual", manualPhase: p.id })}
                                className={clsx(
                                    "rounded-lg border px-3 py-3 text-left transition",
                                    livePhase === p.id
                                        ? "border-gold bg-gold/15 text-white"
                                        : "border-neutral-800 bg-neutral-900 hover:border-neutral-600",
                                )}
                            >
                                <div className="text-xs text-neutral-500">
                                    {p.key} · {p.when}
                                </div>
                                <div className="font-medium">{p.label}</div>
                                {autoPhase === p.id && state.mode === "manual" && (
                                    <div className="text-[10px] uppercase tracking-wider text-gold mt-1">clock says</div>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Waiting Room programme */}
                    <div className="mt-6 border-t border-neutral-800 pt-5">
                        <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-neutral-400">Waiting Room programme</h3>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => updateStage({ segmentId: null, segmentAnchor: now })}
                                className={btn(state.segmentId === null ? "active" : "default")}
                                title="Play every section in order, then repeat"
                            >
                                All sections
                            </button>
                            {THEME.waiting.segments.map((seg) => (
                                <button
                                    key={seg.id}
                                    onClick={() => updateStage({ segmentId: seg.id, segmentAnchor: now })}
                                    className={btn(state.segmentId === seg.id ? "active" : "default")}
                                    title="Play this section on repeat"
                                >
                                    {seg.title}
                                </button>
                            ))}
                        </div>
                        {pos && (
                            <div className="mt-4 flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2">
                                <button onClick={() => jumpTo(pos.index - 1)} className={btn("default")} title="Previous slide">
                                    ‹
                                </button>
                                <div className="min-w-0 flex-1">
                                    <div className="text-xs text-neutral-500">
                                        {pos.item.segment.title} · {pos.index + 1} / {playlist.length} · next in{" "}
                                        {pos.item.duration - pos.offset}s
                                        {livePhase !== "waiting" && " · (not on screen: Waiting Room is not showing)"}
                                    </div>
                                    <div className="truncate text-sm text-neutral-200">
                                        {pos.item.slide
                                            ? `${pos.item.slide.kind === "scripture" ? "" : `[${pos.item.slide.kind}] `}${pos.item.slide.text}`
                                            : `Title card — ${pos.item.segment.title}`}
                                    </div>
                                </div>
                                <button onClick={() => jumpTo(pos.index + 1)} className={btn("default")} title="Next slide">
                                    ›
                                </button>
                            </div>
                        )}
                    </div>
                </Panel>

                {/* Screen */}
                <Panel title="Screen">
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => updateStage((s) => ({ blackout: !s.blackout }))}
                            className={btn(state.blackout ? "danger" : "default")}
                        >
                            {state.blackout ? "Lift blackout" : "Blackout"}
                        </button>
                        <button
                            onClick={() => updateStage((s) => ({ showWatermark: !s.showWatermark }))}
                            className={btn(state.showWatermark ? "active" : "default")}
                        >
                            Watermark {state.showWatermark ? "on" : "off"}
                        </button>
                        <button
                            onClick={() => updateStage({ reloadToken: Date.now() })}
                            className={btn("default")}
                            title="Use after an update has been deployed"
                        >
                            Reload stage
                        </button>
                        <button onClick={() => setShowPreview((v) => !v)} className={btn(showPreview ? "active" : "default")}>
                            Preview {showPreview ? "on" : "off"}
                        </button>
                    </div>
                    {showPreview && (
                        <div className="mt-4">
                            <div className="mb-2 flex gap-2">
                                {(["projector", "overlay"] as const).map((k) => (
                                    <button
                                        key={k}
                                        onClick={() => setPreviewKind(k)}
                                        className={clsx(
                                            "rounded-full px-3 py-1 text-xs uppercase tracking-wider",
                                            previewKind === k ? "bg-gold/20 text-gold" : "text-neutral-500 hover:text-neutral-300",
                                        )}
                                    >
                                        {k === "projector" ? "Projector" : "OBS overlay"}
                                    </button>
                                ))}
                            </div>
                            <ScaledFrame
                                key={previewKind}
                                src={`${STAGE_URL}?preview=1${previewKind === "overlay" ? "&overlay" : ""}`}
                                checkerboard={previewKind === "overlay"}
                            />
                        </div>
                    )}
                </Panel>

                {/* Messages */}
                <Panel title="Message on screen">
                    <div className="space-y-3">
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && showMessage()}
                            placeholder="Title — e.g. Pastor John Doe, or a prayer point"
                            className={input}
                        />
                        <input
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && showMessage()}
                            placeholder="Subtitle (optional) — e.g. Senior Pastor"
                            className={input}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <button onClick={() => setStyle("lower")} className={btn(style === "lower" ? "active" : "default")}>
                                Lower third
                            </button>
                            <button onClick={() => setStyle("full")} className={btn(style === "full" ? "active" : "default")}>
                                Full screen
                            </button>
                            <span className="flex-1" />
                            <button onClick={showMessage} disabled={!title.trim()} className={btn("primary")}>
                                Show
                            </button>
                            <button onClick={() => updateStage({ message: null })} disabled={!state.message} className={btn("default")}>
                                Clear
                            </button>
                        </div>
                        {state.message && (
                            <p className="text-sm text-gold">
                                Showing ({state.message.style === "full" ? "full screen" : "lower third"}): {state.message.title}
                            </p>
                        )}
                        {presets.length > 0 && (
                            <div>
                                <p className="text-xs uppercase tracking-wider text-neutral-500 mb-2">Presets (click to fill)</p>
                                <div className="flex flex-wrap gap-2">
                                    {presets.map((p, i) => (
                                        <button
                                            key={i}
                                            onClick={() => {
                                                setTitle(p.title);
                                                setSubtitle(p.subtitle ?? "");
                                            }}
                                            className="rounded-full border border-neutral-800 px-3 py-1 text-sm hover:border-neutral-500"
                                        >
                                            {p.title}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </Panel>

                {/* Clock */}
                <Panel title="Clock & rehearsal">
                    <div className="space-y-5">
                        <div>
                            <p className="text-sm text-neutral-400 mb-2">
                                Clock correction:{" "}
                                <span className="text-white tabular-nums">
                                    {state.clockOffsetMs >= 0 ? "+" : ""}
                                    {(state.clockOffsetMs / 1000).toFixed(0)}s
                                </span>{" "}
                                — match the screen to the official time (e.g. time.is).
                            </p>
                            <div className="flex gap-2">
                                {[-10, -1, 1, 10].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => updateStage((s) => ({ clockOffsetMs: s.clockOffsetMs + d * 1000 }))}
                                        className={btn("default")}
                                    >
                                        {d > 0 ? `+${d}` : d}s
                                    </button>
                                ))}
                                <button
                                    onClick={() => updateStage({ clockOffsetMs: SETTINGS.clockOffsetSeconds * 1000 })}
                                    className={btn("default")}
                                >
                                    Reset
                                </button>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm text-neutral-400 mb-2">
                                Rehearsal: run the programme from any time of night (turns itself off after{" "}
                                {SETTINGS.rehearsalExpiryMinutes} min). Morning times count as Jan 1.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <input
                                    type="time"
                                    step={1}
                                    value={rehearsalTime}
                                    onChange={(e) => setRehearsalTime(e.target.value)}
                                    className={clsx(input, "w-40")}
                                />
                                {["22:59:50", "23:58:50", "23:59:45"].map((t) => (
                                    <button key={t} onClick={() => setRehearsalTime(t)} className={btn("default")}>
                                        {t}
                                    </button>
                                ))}
                                <button onClick={startRehearsal} className={btn("primary")}>
                                    Start rehearsal
                                </button>
                                {rehearsing && (
                                    <button onClick={() => updateStage({ rehearsal: null })} className={btn("danger")}>
                                        Stop
                                    </button>
                                )}
                            </div>
                            {rehearsalError && <p className="mt-2 text-sm text-red-400">Enter a time like 23:58:30.</p>}
                        </div>
                    </div>
                </Panel>

                {/* OBS */}
                <Panel title="OBS & livestream">
                    <p className="mb-4 text-sm text-neutral-400">
                        Add these in OBS. Browser Sources should be <span className="text-neutral-200">1920 × 1080</span>. The
                        overlay is transparent: put it above the camera in your stream scene.
                    </p>
                    <div className="space-y-2">
                        <CopyRow label="Stream overlay (transparent)" path="/stage/?overlay" />
                        <CopyRow label="Stream overlay (green, for hardware keyers)" path="/stage/?overlay=green" />
                        <CopyRow label="Full visuals (projector look)" path="/stage/" />
                        <CopyRow label="This console as an OBS dock" path="/control/" />
                    </div>
                    <p className="mt-4 text-xs text-neutral-500 leading-5">
                        The console controls OBS sources only when they share its browser: add this console inside OBS
                        (Docks → Custom Browser Docks) and control from there. A console open in Chrome does not reach OBS.
                    </p>
                </Panel>
            </div>

            {/* Shortcuts */}
            <footer className="mt-8 text-xs text-neutral-500 leading-6">
                Stage window shortcuts: <Kbd>1</Kbd>–<Kbd>5</Kbd> manual phase · <Kbd>A</Kbd> automatic ·{" "}
                <Kbd>B</Kbd> blackout · <Kbd>W</Kbd> watermark · <Kbd>Esc</Kbd> clear message · <Kbd>F</Kbd> or double-click
                fullscreen. Drag the stage window onto the projector, then press F.
            </footer>
        </main>
    );
};

/* ---------- small UI helpers ---------- */

/** Shows a 1920×1080 page scaled down to fit, so the preview matches the real output. */
const ScaledFrame: React.FC<{ src: string; checkerboard?: boolean }> = ({ src, checkerboard }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0.3);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1920));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className="relative aspect-video w-full overflow-hidden rounded-lg border border-neutral-800"
            style={{
                background: checkerboard
                    ? "repeating-conic-gradient(#2a2a2a 0% 25%, #1a1a1a 0% 50%) 0 0 / 24px 24px"
                    : "#000",
            }}
        >
            <iframe
                src={src}
                title="Stage preview"
                className="absolute left-0 top-0 origin-top-left border-0"
                style={{ width: 1920, height: 1080, transform: `scale(${scale})`, colorScheme: "normal" }}
                allowTransparency
            />
        </div>
    );
};

const CopyRow: React.FC<{ label: string; path: string }> = ({ label, path }) => {
    const [copied, setCopied] = useState(false);
    const url = `${window.location.origin}${path}`;
    return (
        <div className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2">
            <div className="min-w-0 flex-1">
                <div className="text-xs text-neutral-500">{label}</div>
                <div className="truncate font-mono text-sm text-neutral-200">{url}</div>
            </div>
            <button
                onClick={() => {
                    navigator.clipboard?.writeText(url).then(() => {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                    });
                }}
                className={btn(copied ? "active" : "default")}
            >
                {copied ? "Copied" : "Copy"}
            </button>
        </div>
    );
};

const input =
    "w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-600 focus:border-gold focus:outline-none";

function btn(kind: "default" | "active" | "primary" | "danger") {
    return clsx(
        "rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed",
        kind === "default" && "border border-neutral-700 bg-neutral-900 hover:border-neutral-500",
        kind === "active" && "border border-gold bg-gold/15 text-white",
        kind === "primary" && "bg-gold text-black hover:brightness-110",
        kind === "danger" && "bg-red-600 text-white hover:bg-red-500",
    );
}

const Panel: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-5">
        <h2 className="mb-4 text-sm uppercase tracking-[0.2em] text-neutral-400">{title}</h2>
        {children}
    </section>
);

const Stat: React.FC<{ label: string; value: string; warn?: boolean }> = ({ label, value, warn }) => (
    <div>
        <div className={clsx("text-[10px] uppercase tracking-[0.2em]", warn ? "text-red-400" : "text-neutral-500")}>{label}</div>
        <div className={clsx("text-xl", warn && "text-red-300")}>{value}</div>
    </div>
);

const Banner: React.FC<{ tone: "red" | "amber" | "neutral"; children: React.ReactNode }> = ({ tone, children }) => (
    <div
        className={clsx(
            "rounded-lg px-4 py-2 text-sm",
            tone === "red" && "bg-red-600/20 border border-red-600 text-red-200 font-semibold",
            tone === "amber" && "bg-amber-500/10 border border-amber-600/60 text-amber-200",
            tone === "neutral" && "bg-neutral-800/60 border border-neutral-700 text-neutral-300",
        )}
    >
        {children}
    </div>
);

const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <kbd className="rounded border border-neutral-700 bg-neutral-900 px-1.5 py-0.5 text-neutral-300">{children}</kbd>
);
