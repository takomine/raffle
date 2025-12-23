"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";

interface ParticipantBackdropProps {
    highlightedId?: string | null;
}

export function ParticipantBackdrop({ highlightedId }: ParticipantBackdropProps) {
    const { participants, divisions, activeDivisionId } = useRaffleStore();

    // Get eligible participants for the active division
    const eligibleParticipants = React.useMemo(() => {
        let filtered = participants.filter((p) => !p.isExcluded);
        if (activeDivisionId) {
            filtered = filtered.filter((p) => p.divisionId === activeDivisionId);
        }
        return filtered;
    }, [participants, activeDivisionId]);

    // Get division color
    const getDivColor = (divId: string) => {
        const div = divisions.find((d) => d.id === divId);
        return div?.color || "#6366f1";
    };

    if (eligibleParticipants.length === 0) {
        return null;
    }

    // Create multiple columns of names
    const columns = 5;
    const repeatedParticipants = [...eligibleParticipants, ...eligibleParticipants, ...eligibleParticipants];

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Gradient overlays for fade effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background z-10" />

            {/* Scrolling names grid */}
            <div className="absolute inset-0 flex justify-center items-center">
                <div
                    className="grid gap-4 animate-backdrop-scroll opacity-[0.08]"
                    style={{
                        gridTemplateColumns: `repeat(${columns}, minmax(180px, 1fr))`,
                    }}
                >
                    {repeatedParticipants.map((participant, index) => (
                        <div
                            key={`${participant.id}-${index}`}
                            className={`
                text-center py-2 px-4 rounded-lg text-sm font-medium
                transition-all duration-300
                ${highlightedId === participant.id
                                    ? "opacity-100 scale-110 text-white"
                                    : ""
                                }
              `}
                            style={{
                                color: highlightedId === participant.id ? getDivColor(participant.divisionId) : undefined,
                            }}
                        >
                            {participant.name}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
