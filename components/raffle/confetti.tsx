"use client";

import * as React from "react";

interface ConfettiPiece {
    id: number;
    x: number;
    y: number;
    rotation: number;
    scale: number;
    color: string;
    vx: number;
    vy: number;
    vr: number;
}

const COLORS = [
    "#f43f5e", // rose
    "#f97316", // orange
    "#eab308", // yellow
    "#22c55e", // green
    "#06b6d4", // cyan
    "#3b82f6", // blue
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#fbbf24", // amber
    "#14b8a6", // teal
];

export function Confetti() {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

    React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Set canvas size
        const updateSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        updateSize();
        window.addEventListener("resize", updateSize);

        // Create confetti pieces
        const pieces: ConfettiPiece[] = [];
        const pieceCount = 150;

        for (let i = 0; i < pieceCount; i++) {
            pieces.push({
                id: i,
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height * 0.5 - canvas.height * 0.5,
                rotation: Math.random() * 360,
                scale: 0.5 + Math.random() * 0.5,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                vx: (Math.random() - 0.5) * 8,
                vy: Math.random() * 3 + 2,
                vr: (Math.random() - 0.5) * 10,
            });
        }

        // Animation loop
        let frameId: number;
        let startTime = Date.now();
        const duration = 4000;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed > duration) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const opacity = 1 - elapsed / duration;

            pieces.forEach((piece) => {
                // Update position
                piece.x += piece.vx;
                piece.y += piece.vy;
                piece.rotation += piece.vr;
                piece.vy += 0.1; // gravity

                // Draw confetti
                ctx.save();
                ctx.translate(piece.x, piece.y);
                ctx.rotate((piece.rotation * Math.PI) / 180);
                ctx.scale(piece.scale, piece.scale);
                ctx.globalAlpha = opacity;

                // Draw rectangle confetti
                ctx.fillStyle = piece.color;
                ctx.fillRect(-5, -10, 10, 20);

                ctx.restore();
            });

            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener("resize", updateSize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-50"
            style={{ width: "100vw", height: "100vh" }}
        />
    );
}
