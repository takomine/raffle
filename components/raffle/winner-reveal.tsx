"use client";

import * as React from "react";
import { Participant } from "@/lib/types";
import { useRaffleStore } from "@/lib/raffle-store";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { RotateCcw, Check, Trophy, Sparkles } from "lucide-react";
import { Confetti } from "@/components/raffle/confetti";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface WinnerRevealProps {
    winner: Participant | null;
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (prizeLabel?: string) => void;
    onRespin: () => void;
    initialPrizeId?: string;
}

export function WinnerReveal({
    winner,
    isOpen,
    onClose,
    onConfirm,
    onRespin,
    initialPrizeId,
}: WinnerRevealProps) {
    const { divisions, config } = useRaffleStore();
    const [showConfetti, setShowConfetti] = React.useState(false);

    // Get division info
    const division = divisions.find((d) => d.id === winner?.divisionId);

    // Get prize info
    const prizeTier = config.prizeTiers.find((t) => t.id === initialPrizeId);

    // Show confetti when dialog opens
    React.useEffect(() => {
        if (isOpen && winner) {
            setShowConfetti(true);
            const timer = setTimeout(() => setShowConfetti(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [isOpen, winner]);

    const handleConfirm = () => {
        if (config.enablePrizeTiers && prizeTier) {
            onConfirm(prizeTier.label);
        } else {
            onConfirm();
        }
    };

    if (!winner) return null;

    return (
        <>
            {showConfetti && <Confetti />}

            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="sm:max-w-md border-0 bg-gradient-to-b from-zinc-900 to-zinc-950 overflow-hidden">
                    {/* Accessibility - hidden title for screen readers */}
                    <VisuallyHidden>
                        <DialogTitle>Winner Announcement</DialogTitle>
                        <DialogDescription>
                            {winner.name} from {division?.name || "unknown"} division has won
                        </DialogDescription>
                    </VisuallyHidden>
                    {/* Decorative background */}
                    <div
                        className="absolute inset-0 opacity-30"
                        style={{
                            background: `radial-gradient(circle at 50% 0%, ${division?.color || "#f59e0b"} 0%, transparent 50%)`,
                        }}
                    />

                    {/* Content */}
                    <div className="relative z-10 py-6 text-center">
                        {/* Trophy Icon */}
                        <div className="flex justify-center mb-4">
                            <div
                                className="relative p-4 rounded-full"
                                style={{
                                    background: `linear-gradient(135deg, ${division?.color || "#f59e0b"} 0%, ${division?.color || "#f59e0b"}80 100%)`,
                                    boxShadow: `0 10px 40px ${division?.color || "#f59e0b"}50`,
                                }}
                            >
                                <Trophy className="h-8 w-8 text-white" />
                                <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300 animate-pulse" />
                            </div>
                        </div>

                        {/* Title */}
                        <div className="mb-6">
                            <h2 className="text-lg font-medium text-white/60 mb-1">
                                Congratulations!
                            </h2>
                            <p className="text-sm text-white/40">We have a winner</p>
                        </div>

                        {/* Winner Name - Main Focus */}
                        <div className="mb-6">
                            <h1
                                className="text-3xl md:text-4xl font-black tracking-tight mb-3"
                                style={{ color: division?.color || "#fff" }}
                            >
                                {winner.name}
                            </h1>

                            {/* Division Badge */}
                            {division && (
                                <div
                                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold"
                                    style={{
                                        backgroundColor: `${division.color}20`,
                                        color: division.color,
                                        border: `1px solid ${division.color}40`,
                                    }}
                                >
                                    <span
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: division.color }}
                                    />
                                    {division.name} Division
                                </div>
                            )}
                        </div>

                        {/* Prize Display */}
                        {config.enablePrizeTiers && prizeTier && (
                            <div className="mb-4">
                                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                                    <span className="text-amber-400 text-sm font-medium">Prize:</span>
                                    <span className="text-amber-300 text-lg font-bold">{prizeTier.label}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <DialogFooter className="relative z-10 flex gap-3 sm:gap-3 border-t border-white/10 pt-4">
                        <Button
                            variant="outline"
                            onClick={onRespin}
                            className="flex-1 gap-2 bg-white/5 border-white/10 hover:bg-white/10"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Re-spin
                        </Button>
                        <Button
                            onClick={handleConfirm}
                            className="flex-1 gap-2"
                            style={{
                                backgroundColor: division?.color || "#22c55e",
                            }}
                        >
                            <Check className="h-4 w-4" />
                            Confirm Winner
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
