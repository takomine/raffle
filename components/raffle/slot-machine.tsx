"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { Participant } from "@/lib/types";

interface SlotMachineProps {
    isSpinning: boolean;
    onComplete: (winner: Participant) => void;
    onCyclingName?: (participant: Participant | null) => void;
}

export function SlotMachine({ isSpinning, onComplete, onCyclingName }: SlotMachineProps) {
    const { participants, divisions, activeDivisionId, config } = useRaffleStore();

    const [displayName, setDisplayName] = React.useState<string>("Ready to Draw");
    const [displayColor, setDisplayColor] = React.useState<string>("#6366f1");
    const [phase, setPhase] = React.useState<"idle" | "spinning" | "revealing">("idle");

    // Get eligible participants
    const eligibleParticipants = React.useMemo(() => {
        let filtered = participants.filter((p) => !p.isExcluded);
        if (!config.allowRepeatWinners) {
            filtered = filtered.filter((p) => !p.isWinner);
        }
        if (activeDivisionId) {
            filtered = filtered.filter((p) => p.divisionId === activeDivisionId);
        }
        return filtered;
    }, [participants, activeDivisionId, config.allowRepeatWinners]);

    // Get division color helper
    const getDivColor = React.useCallback((divId: string) => {
        const div = divisions.find((d) => d.id === divId);
        return div?.color || "#6366f1";
    }, [divisions]);

    // Get active division
    const activeDiv = divisions.find((d) => d.id === activeDivisionId);

    // Main spinning effect - using a simple interval-based approach
    React.useEffect(() => {
        if (!isSpinning) {
            if (phase !== "revealing") {
                setPhase("idle");
                onCyclingName?.(null);
            }
            return;
        }

        if (eligibleParticipants.length === 0) {
            return;
        }

        // Start spinning
        setPhase("spinning");

        // Pre-select the winner
        const winnerIndex = Math.floor(Math.random() * eligibleParticipants.length);
        const winner = eligibleParticipants[winnerIndex];

        // Animation parameters
        const duration = config.animationDuration; // e.g., 3000ms for "slow"
        const startTime = Date.now();

        const tick = () => {
            const elapsed = Date.now() - startTime;

            // Check if animation should end
            if (elapsed >= duration) {
                // Show winner
                setDisplayName(winner.name);
                setDisplayColor(getDivColor(winner.divisionId));
                setPhase("revealing");
                onCyclingName?.(winner);

                // Delay before completing
                setTimeout(() => {
                    setPhase("idle");
                    onComplete(winner);
                }, 500);
                return;
            }

            // Update display with random name
            const randomIndex = Math.floor(Math.random() * eligibleParticipants.length);
            const randomParticipant = eligibleParticipants[randomIndex];
            setDisplayName(randomParticipant.name);
            setDisplayColor(getDivColor(randomParticipant.divisionId));
            onCyclingName?.(randomParticipant);

            // Calculate next interval (slow down towards end)
            const progress = elapsed / duration;
            let interval = 50;
            if (progress > 0.6) {
                const slowProgress = (progress - 0.6) / 0.4;
                interval = 50 + Math.floor(slowProgress * slowProgress * 300);
            }

            // Schedule next tick
            setTimeout(tick, interval);
        };

        // Start the animation
        tick();

        // No cleanup needed since we use setTimeout chain
    }, [isSpinning]); // Only depend on isSpinning to avoid re-triggering

    // Determine display content
    const getDisplayContent = () => {
        if (phase === "spinning" || phase === "revealing") {
            return displayName;
        }
        if (eligibleParticipants.length === 0) {
            return "No eligible participants";
        }
        return "Ready to Draw";
    };

    const isEmpty = eligibleParticipants.length === 0;

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4">
            {/* Main Display Card */}
            <div
                className={`
          relative w-full rounded-2xl overflow-hidden
          transition-all duration-300 ease-out
          ${phase === "revealing" ? "scale-[1.01]" : "scale-100"}
        `}
            >
                {/* Gradient Background */}
                <div
                    className="absolute inset-0 opacity-25"
                    style={{
                        background: `radial-gradient(ellipse at center, ${phase !== "idle" ? displayColor : (activeDiv?.color || "#6366f1")
                            } 0%, transparent 70%)`,
                    }}
                />

                {/* Border Glow */}
                {phase === "revealing" && (
                    <div
                        className="absolute inset-0 rounded-2xl"
                        style={{
                            boxShadow: `0 0 60px ${displayColor}40, inset 0 0 40px ${displayColor}20`,
                        }}
                    />
                )}

                {/* Content */}
                <div className="relative z-10 py-12 px-6 md:py-16 md:px-10">
                    {/* Main Name Display */}
                    <div className="text-center min-h-[80px] flex items-center justify-center">
                        <h1
                            className={`
                text-3xl sm:text-4xl md:text-5xl font-bold
                transition-all duration-150 leading-tight
                ${isEmpty ? "text-muted-foreground/40" : ""}
                ${phase === "spinning" ? "opacity-90" : ""}
                ${phase === "revealing" ? "animate-pulse" : ""}
              `}
                            style={{
                                color: phase !== "idle" ? displayColor : undefined,
                            }}
                        >
                            {getDisplayContent()}
                        </h1>
                    </div>

                    {/* Spinning Indicator */}
                    {phase === "spinning" && (
                        <div className="flex justify-center mt-6">
                            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                                <div className="flex gap-1">
                                    <span className="w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
                                    <span className="w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
                                    <span className="w-2 h-2 rounded-full bg-white animate-bounce" />
                                </div>
                                <span className="text-sm font-medium text-white/80 ml-1">Drawing...</span>
                            </div>
                        </div>
                    )}

                    {/* Ready State */}
                    {phase === "idle" && !isEmpty && (
                        <div className="text-center mt-4">
                            <p className="text-muted-foreground/60 text-sm">
                                Press the button below to start
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-muted-foreground">Eligible:</span>
                    <span className="font-semibold">{eligibleParticipants.length}</span>
                </div>
                <div className="w-px h-4 bg-border" />
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-muted-foreground">Winners:</span>
                    <span className="font-semibold">
                        {participants.filter((p) => p.isWinner).length}
                    </span>
                </div>
            </div>
        </div>
    );
}
