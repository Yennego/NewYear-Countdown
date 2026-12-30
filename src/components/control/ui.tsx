"use client";

import React, { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

/* ---------- small UI helpers ---------- */

/** Shows a 1920×1080 page scaled down to fit, so the preview matches the real output. */
export const ScaledFrame: React.FC<{ src: string; checkerboard?: boolean }> = ({ src, checkerboard }) => {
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

export const CopyRow: React.FC<{ label: string; path: string }> = ({ label, path }) => {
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

export const input =
    "w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-600 focus:border-gold focus:outline-none";

export function btn(kind: "default" | "active" | "primary" | "danger") {
    return clsx(
        "rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed",
        kind === "default" && "border border-neutral-700 bg-neutral-900 hover:border-neutral-500",
        kind === "active" && "border border-gold bg-gold/15 text-white",
        kind === "primary" && "bg-gold text-black hover:brightness-110",
        kind === "danger" && "bg-red-600 text-white hover:bg-red-500",
    );
}

export const Panel: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-5">
        <h2 className="mb-4 text-sm uppercase tracking-[0.2em] text-neutral-400">{title}</h2>
        {children}
    </section>
);

export const Stat: React.FC<{ label: string; value: string; warn?: boolean }> = ({ label, value, warn }) => (
    <div>
        <div className={clsx("text-[10px] uppercase tracking-[0.2em]", warn ? "text-red-400" : "text-neutral-500")}>{label}</div>
        <div className={clsx("text-xl", warn && "text-red-300")}>{value}</div>
    </div>
);

export const Banner: React.FC<{ tone: "red" | "amber" | "neutral"; children: React.ReactNode }> = ({ tone, children }) => (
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

export const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <kbd className="rounded border border-neutral-700 bg-neutral-900 px-1.5 py-0.5 text-neutral-300">{children}</kbd>
);
