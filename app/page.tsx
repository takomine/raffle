"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { Participant } from "@/lib/types";
import { ParticipantBackdrop } from "@/components/raffle/participant-backdrop";
import { SlotMachine } from "@/components/raffle/slot-machine";
import { WinnerReveal } from "@/components/raffle/winner-reveal";
import { InstructionsDialog } from "@/components/raffle/instructions-dialog";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import {
  Settings,
  Trophy,
  Users,
  Maximize2,
  Minimize2,
  Sparkles,
  ChevronRight,
  Gift,
  Play,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function RafflePage() {
  const {
    divisions,
    participants,
    winners,
    activeDivisionId,
    setActiveDivision,
    isRaffleRunning,
    setRaffleRunning,
    addWinner,
    config,
  } = useRaffleStore();

  const [currentWinner, setCurrentWinner] = React.useState<Participant | null>(null);
  const [showWinnerDialog, setShowWinnerDialog] = React.useState(false);
  const [cyclingName, setCyclingName] = React.useState<Participant | null>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [selectedPrizeId, setSelectedPrizeId] = React.useState<string>("");

  // Set initial prize ID
  React.useEffect(() => {
    if (config.enablePrizeTiers && config.prizeTiers.length > 0 && !selectedPrizeId) {
      setSelectedPrizeId(config.prizeTiers[0].id);
    }
  }, [config.enablePrizeTiers, config.prizeTiers, selectedPrizeId]);

  // Get eligible participants count
  const getEligibleCount = () => {
    let filtered = participants.filter((p) => !p.isExcluded && !p.isWinner);
    if (activeDivisionId) {
      filtered = filtered.filter((p) => p.divisionId === activeDivisionId);
    }
    return filtered.length;
  };

  const eligibleCount = getEligibleCount();
  const activeDiv = divisions.find((d) => d.id === activeDivisionId);
  const selectedPrize = config.prizeTiers.find((t) => t.id === selectedPrizeId);

  // Handle spin
  const handleSpin = () => {
    if (eligibleCount === 0) {
      toast.error("No eligible participants to draw from");
      return;
    }
    setRaffleRunning(true);
  };

  // Handle spin complete
  const handleSpinComplete = (winner: Participant) => {
    setRaffleRunning(false);
    setCurrentWinner(winner);
    setShowWinnerDialog(true);
  };

  // Handle confirm winner
  const handleConfirmWinner = (prizeLabel?: string) => {
    if (currentWinner) {
      addWinner(currentWinner.id, prizeLabel);
      toast.success(`${currentWinner.name} added to winners!`);
    }
    setShowWinnerDialog(false);
    setCurrentWinner(null);
  };

  // Handle respin
  const handleRespin = () => {
    setShowWinnerDialog(false);
    setCurrentWinner(null);
    setTimeout(() => handleSpin(), 100);
  };

  // Toggle fullscreen
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  // Listen for fullscreen changes
  React.useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex flex-col">
      <Toaster richColors position="top-right" />

      {/* Background names */}
      <ParticipantBackdrop highlightedId={cyclingName?.id} />

      {/* Header */}
      <header className="relative z-20 border-b bg-background/90 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-none">Raffle Draw</h1>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{participants.length} participants</span>
                <span>•</span>
                <span>{winners.length} winners</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <InstructionsDialog />
            <Button variant="ghost" size="icon" onClick={toggleFullscreen} className="h-8 w-8">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Link href="/admin">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Selection Area - Compact */}
        <div className="px-4 py-3 bg-muted/20 border-t flex flex-wrap items-center gap-6">
          {/* Division Selection */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Division:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setActiveDivision(null)}
                disabled={isRaffleRunning}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${!activeDivisionId
                    ? "bg-white text-black shadow-md"
                    : "bg-white/10 text-white/70 hover:bg-white/15"
                  }
                  ${isRaffleRunning ? "opacity-50 pointer-events-none" : ""}
                `}
              >
                All
              </button>
              {divisions.map((div) => (
                <button
                  key={div.id}
                  onClick={() => setActiveDivision(div.id)}
                  disabled={isRaffleRunning}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5
                    ${activeDivisionId === div.id
                      ? "shadow-md"
                      : "bg-white/10 hover:bg-white/15"
                    }
                    ${isRaffleRunning ? "opacity-50 pointer-events-none" : ""}
                  `}
                  style={{
                    backgroundColor: activeDivisionId === div.id ? div.color : undefined,
                    color: activeDivisionId === div.id ? "white" : "rgba(255,255,255,0.7)",
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: activeDivisionId === div.id ? "white" : div.color }}
                  />
                  {div.name}
                </button>
              ))}
            </div>
          </div>

          {/* Prize Selection */}
          {config.enablePrizeTiers && config.prizeTiers.length > 0 && (
            <>
              <div className="w-px h-6 bg-white/10" />
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Prize:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {config.prizeTiers.map((tier) => (
                    <button
                      key={tier.id}
                      onClick={() => setSelectedPrizeId(tier.id)}
                      disabled={isRaffleRunning}
                      className={`
                        px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                        ${selectedPrizeId === tier.id
                          ? "bg-amber-500 text-white shadow-md"
                          : "bg-white/10 text-white/70 hover:bg-white/15"
                        }
                        ${isRaffleRunning ? "opacity-50 pointer-events-none" : ""}
                      `}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main raffle area */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-3xl flex flex-col items-center">
          {/* Current Selection Status */}
          <div className="mb-6 flex items-center gap-3 text-sm">
            <span className="text-muted-foreground font-medium">Drawing for:</span>
            <div
              className="flex items-center gap-2 px-3 py-1 rounded-full font-semibold"
              style={{
                backgroundColor: `${activeDiv?.color || "#6366f1"}20`,
                color: activeDiv?.color || "#6366f1",
              }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeDiv?.color || "#6366f1" }} />
              {activeDiv?.name || "All"} Pool
            </div>
            {config.enablePrizeTiers && selectedPrize && (
              <>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-500 font-semibold">
                  {selectedPrize.label}
                </span>
              </>
            )}
          </div>

          {/* Slot machine */}
          <SlotMachine
            isSpinning={isRaffleRunning}
            onComplete={handleSpinComplete}
            onCyclingName={setCyclingName}
          />

          {/* Spin button */}
          <div className="mt-10 relative">
            {/* Glow effect */}
            {!isRaffleRunning && eligibleCount > 0 && (
              <div
                className="absolute inset-0 blur-2xl opacity-40 animate-pulse pointer-events-none rounded-full"
                style={{ backgroundColor: activeDiv?.color || "#6366f1" }}
              />
            )}

            <Button
              size="lg"
              onClick={isRaffleRunning ? undefined : handleSpin}
              disabled={eligibleCount === 0 || isRaffleRunning}
              className={`
                relative px-12 py-6 text-lg font-bold rounded-full transition-all duration-300
                ${isRaffleRunning ? "opacity-70" : "hover:scale-105 active:scale-95"}
              `}
              style={{
                backgroundColor: activeDiv?.color || "#6366f1",
                boxShadow: eligibleCount > 0 && !isRaffleRunning
                  ? `0 10px 30px ${activeDiv?.color || "#6366f1"}40`
                  : undefined,
              }}
            >
              {isRaffleRunning ? (
                <>
                  <Sparkles className="h-5 w-5 mr-2 animate-spin" />
                  Spinning...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2 fill-current" />
                  Spin to Draw
                </>
              )}
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 border-t bg-background/90 backdrop-blur-xl">
        <div className="flex h-10 items-center justify-center gap-8 px-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">Eligible:</span>
            <span className="font-semibold">{eligibleCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">Winners:</span>
            <span className="font-semibold">{winners.length}</span>
          </div>
        </div>
      </footer>

      {/* Winner dialog */}
      <WinnerReveal
        winner={currentWinner}
        isOpen={showWinnerDialog}
        onClose={() => setShowWinnerDialog(false)}
        onConfirm={handleConfirmWinner}
        onRespin={handleRespin}
        initialPrizeId={selectedPrizeId}
      />
    </div>
  );
}
