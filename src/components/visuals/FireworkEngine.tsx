"use client";

import React, { useEffect, useRef } from "react";
import { THEME } from "@/themes";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    alpha: number;
    color: string;
    size: number;
    decay: number;
}

/** A particle that flies out, gathers into a glyph, holds, then explodes. */
interface FormationParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    tx: number;
    ty: number;
    color: string;
    size: number;
    /** ms after the gather phase starts before this particle steers home (left-to-right fill). */
    delay: number;
    twinkle: number;
    alpha: number;
}

/** Choreography of the year formation, in ms from mount. */
export const FORMATION_TIMING = {
    burstAt: 300, // central burst (under the fading flash)
    gatherAt: 900, // particles start steering to their place in the numerals
    holdAt: 2600, // numerals fully formed: shimmer
    explodeAt: 5800, // numerals burst outward; ambient fireworks take over
} as const;

interface Props {
    /** Text to form from particles before the regular show (e.g. "2027"). Omit to skip. */
    formationText?: string;
    /** Called when the formation explodes (time to bring in the declaration). */
    onFormationDone?: () => void;
    /** Fade trails to transparent instead of black (for the OBS overlay). */
    transparent?: boolean;
}

export const FireworkEngine: React.FC<Props> = ({ formationText, onFormationDone, transparent = false }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const doneRef = useRef(onFormationDone);

    useEffect(() => {
        doneRef.current = onFormationDone;
    }, [onFormationDone]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const colors = THEME.colors.fireworks;
        const gold = THEME.colors.primary;

        let particles: Particle[] = [];
        let formation: FormationParticle[] = [];
        let animationFrameId = 0;
        let cancelled = false;
        const start = performance.now();
        let formationState: "pending" | "burst" | "done" = formationText ? "pending" : "done";
        let sideBurstsFired = false;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const createFirework = (x: number, y: number, scale = 1) => {
            const isCross = Math.random() < 0.2; // 20% chance for a cross burst
            const count = Math.round((isCross ? 80 : 150) * scale);

            for (let i = 0; i < count; i++) {
                let vx, vy;

                if (isCross) {
                    // Cross logic: horizontal or vertical speed
                    const isHorizontal = Math.random() > 0.5;
                    const speed = (Math.random() - 0.5) * 15;
                    vx = isHorizontal ? speed : 0;
                    vy = isHorizontal ? 0 : speed;
                } else {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = Math.random() * 8 + 2;
                    vx = Math.cos(angle) * speed;
                    vy = Math.sin(angle) * speed;
                }

                particles.push({
                    x,
                    y,
                    vx,
                    vy,
                    alpha: 1,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    size: Math.random() * 3 + 1,
                    decay: Math.random() * 0.015 + 0.005,
                });
            }
        };

        /** Render the text off-screen and sample its pixels as particle targets. */
        const buildFormation = (text: string) => {
            const w = canvas.width;
            const h = canvas.height;
            const off = document.createElement("canvas");
            off.width = w;
            off.height = h;
            const octx = off.getContext("2d");
            if (!octx) return;

            const fontSize = Math.min(h * 0.42, (w * 0.8) / (text.length * 0.62));
            const family = getComputedStyle(document.body).fontFamily || "sans-serif";
            octx.fillStyle = "#fff";
            octx.textAlign = "center";
            octx.textBaseline = "middle";
            octx.font = `800 ${fontSize}px ${family}`;
            octx.fillText(text, w / 2, h * 0.46);

            const data = octx.getImageData(0, 0, w, h).data;
            // Choose a sampling step that gives roughly 1,200–1,600 particles at any screen size.
            let step = Math.max(3, Math.round(fontSize / 42));
            let points: [number, number][] = [];
            for (let attempt = 0; attempt < 4; attempt++) {
                points = [];
                for (let y = 0; y < h; y += step) {
                    for (let x = 0; x < w; x += step) {
                        if (data[(y * w + x) * 4 + 3] > 128) points.push([x, y]);
                    }
                }
                if (points.length <= 1600) break;
                step += 1;
            }

            const cx = w / 2;
            const cy = h * 0.46;
            const minX = Math.min(...points.map((p) => p[0]));
            const spanX = Math.max(1, Math.max(...points.map((p) => p[0])) - minX);

            formation = points.map(([tx, ty]) => {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 12 + 3;
                return {
                    x: cx,
                    y: cy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    tx,
                    ty,
                    color: Math.random() < 0.75 ? gold : colors[Math.floor(Math.random() * colors.length)],
                    size: Math.random() * 1.4 + 1.2,
                    delay: ((tx - minX) / spanX) * 600,
                    twinkle: Math.random() * Math.PI * 2,
                    alpha: 1,
                };
            });
        };

        const stepFormation = (t: number) => {
            const { gatherAt, holdAt, explodeAt } = FORMATION_TIMING;
            const cx = canvas.width / 2;
            const cy = canvas.height * 0.46;

            if (t >= explodeAt && formationState === "burst") {
                formationState = "done";
                // Blow the numerals apart from their centre.
                for (const p of formation) {
                    const dx = p.x - cx;
                    const dy = p.y - cy;
                    const dist = Math.hypot(dx, dy) || 1;
                    const speed = Math.random() * 7 + 3;
                    p.vx = (dx / dist) * speed + (Math.random() - 0.5) * 2;
                    p.vy = (dy / dist) * speed + (Math.random() - 0.5) * 2 - 2;
                }
                doneRef.current?.();
            }

            if (!sideBurstsFired && t >= holdAt) {
                sideBurstsFired = true;
                createFirework(canvas.width * 0.12, canvas.height * 0.3, 0.8);
                createFirework(canvas.width * 0.88, canvas.height * 0.3, 0.8);
            }

            for (const p of formation) {
                if (formationState === "done") {
                    // Falling sparks after the explosion
                    p.vy += 0.06;
                    p.vx *= 0.985;
                    p.alpha -= 0.012;
                } else if (t >= gatherAt + p.delay) {
                    // Spring towards the target, settling over ~1.5s
                    const ramp = Math.min(1, (t - gatherAt - p.delay) / 700);
                    p.vx = (p.vx + (p.tx - p.x) * 0.02 * ramp) * (0.86 - 0.06 * ramp);
                    p.vy = (p.vy + (p.ty - p.y) * 0.02 * ramp) * (0.86 - 0.06 * ramp);
                } else {
                    // Free burst with drag
                    p.vx *= 0.95;
                    p.vy *= 0.95;
                }
                p.x += p.vx;
                p.y += p.vy;

                if (p.alpha <= 0) continue;
                let alpha = p.alpha;
                let size = p.size;
                if (formationState === "burst" && t >= holdAt - 400) {
                    // Shimmer while held, with the occasional bright glint
                    alpha = 0.65 + 0.35 * Math.sin(t / 140 + p.twinkle);
                    if (Math.random() < 0.004) size *= 2.2;
                }
                ctx.globalAlpha = Math.max(0, alpha);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
                ctx.fill();
            }

            if (formationState === "done") formation = formation.filter((p) => p.alpha > 0);
        };

        const draw = () => {
            const t = performance.now() - start;

            // Fade the previous frame to leave trails: towards black on the projector,
            // towards transparent in overlay mode so the camera shows through.
            ctx.globalCompositeOperation = transparent ? "destination-out" : "source-over";
            ctx.globalAlpha = 1;
            ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = "lighter";

            if (formationState === "pending" && t >= FORMATION_TIMING.burstAt && formation.length > 0) {
                formationState = "burst";
            }
            if (formationState !== "pending") stepFormation(t);

            particles = particles.filter((p) => p.alpha > 0);

            particles.forEach((p) => {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();

                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.05; // Gravity
                p.alpha -= p.decay;
            });

            // Ambient show runs once the formation (if any) has exploded.
            const ambient = formationState === "done" && (!formationText || t >= FORMATION_TIMING.explodeAt + 400);
            if (ambient && Math.random() < 0.05) {
                createFirework(Math.random() * canvas.width, Math.random() * canvas.height * 0.5);
            }

            animationFrameId = requestAnimationFrame(draw);
        };

        window.addEventListener("resize", resize);
        resize();

        if (formationText) {
            // Wait for the webfont so the numerals use the theme typeface; never wait past the burst.
            const fontWait = Promise.race([
                document.fonts?.ready ?? Promise.resolve(),
                new Promise((r) => setTimeout(r, FORMATION_TIMING.burstAt)),
            ]);
            fontWait.then(() => {
                if (cancelled) return;
                buildFormation(formationText);
                if (formation.length === 0) {
                    // Nothing to draw: go straight to the show
                    formationState = "done";
                    doneRef.current?.();
                }
            });
        }

        draw();

        return () => {
            cancelled = true;
            window.removeEventListener("resize", resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, [formationText, transparent]);

    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
};
