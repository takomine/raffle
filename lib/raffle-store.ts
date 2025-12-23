"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
    RaffleState,
    Division,
    Participant,
    Winner,
    defaultConfig,
    divisionColors,
} from "./types";

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 11);

// Initial divisions
const initialDivisions: Division[] = [
    { id: "hr", name: "HR", color: divisionColors[0], order: 0 },
    { id: "it", name: "IT", color: divisionColors[4], order: 1 },
    { id: "finance", name: "Finance", color: divisionColors[2], order: 2 },
];

export const useRaffleStore = create<RaffleState>()(
    persist(
        (set, get) => ({
            // Initial State
            divisions: initialDivisions,
            participants: [],
            winners: [],
            config: defaultConfig,
            activeDivisionId: null,
            isRaffleRunning: false,
            currentWinner: null,

            // Division Actions
            addDivision: (name, color) => {
                const divisions = get().divisions;
                const newDivision: Division = {
                    id: generateId(),
                    name,
                    color,
                    order: divisions.length,
                };
                set({ divisions: [...divisions, newDivision] });
            },

            updateDivision: (id, updates) => {
                set({
                    divisions: get().divisions.map((d) =>
                        d.id === id ? { ...d, ...updates } : d
                    ),
                });
            },

            deleteDivision: (id) => {
                set({
                    divisions: get().divisions.filter((d) => d.id !== id),
                    participants: get().participants.filter((p) => p.divisionId !== id),
                    activeDivisionId:
                        get().activeDivisionId === id ? null : get().activeDivisionId,
                });
            },

            reorderDivisions: (divisionIds) => {
                const divisions = get().divisions;
                const reordered = divisionIds
                    .map((id, index) => {
                        const div = divisions.find((d) => d.id === id);
                        return div ? { ...div, order: index } : null;
                    })
                    .filter(Boolean) as Division[];
                set({ divisions: reordered });
            },

            // Participant Actions
            addParticipant: (name, divisionId) => {
                const id = generateId();
                const newParticipant: Participant = {
                    id,
                    name: name.trim(),
                    divisionId,
                    isWinner: false,
                    isExcluded: false,
                    createdAt: Date.now(),
                };
                set({ participants: [...get().participants, newParticipant] });
                return id;
            },

            addParticipants: (names, divisionId) => {
                const newParticipants: Participant[] = names
                    .map((name) => name.trim())
                    .filter((name) => name.length > 0)
                    .map((name) => ({
                        id: generateId(),
                        name,
                        divisionId,
                        isWinner: false,
                        isExcluded: false,
                        createdAt: Date.now(),
                    }));
                set({ participants: [...get().participants, ...newParticipants] });
            },

            updateParticipant: (id, updates) => {
                set({
                    participants: get().participants.map((p) =>
                        p.id === id ? { ...p, ...updates } : p
                    ),
                });
            },

            deleteParticipant: (id) => {
                set({
                    participants: get().participants.filter((p) => p.id !== id),
                });
            },

            deleteAllParticipants: (divisionId) => {
                if (divisionId) {
                    set({
                        participants: get().participants.filter(
                            (p) => p.divisionId !== divisionId
                        ),
                    });
                } else {
                    set({ participants: [] });
                }
            },

            // Winner Actions
            addWinner: (participantId, prizeLabel) => {
                const participant = get().participants.find(
                    (p) => p.id === participantId
                );
                const division = get().divisions.find(
                    (d) => d.id === participant?.divisionId
                );

                if (!participant || !division) return;

                const newWinner: Winner = {
                    id: generateId(),
                    participantId,
                    participantName: participant.name,
                    divisionId: division.id,
                    divisionName: division.name,
                    prizeLabel,
                    timestamp: Date.now(),
                };

                // Mark participant as winner if config says to exclude from future
                if (get().config.excludeWinnersFromFuture) {
                    set({
                        participants: get().participants.map((p) =>
                            p.id === participantId ? { ...p, isWinner: true } : p
                        ),
                    });
                }

                set({ winners: [...get().winners, newWinner] });
            },

            removeWinner: (winnerId) => {
                const winner = get().winners.find((w) => w.id === winnerId);
                if (winner) {
                    // Unmark participant as winner
                    set({
                        participants: get().participants.map((p) =>
                            p.id === winner.participantId ? { ...p, isWinner: false } : p
                        ),
                        winners: get().winners.filter((w) => w.id !== winnerId),
                    });
                }
            },

            clearWinners: () => {
                // Unmark all participants as winners
                set({
                    participants: get().participants.map((p) => ({
                        ...p,
                        isWinner: false,
                    })),
                    winners: [],
                });
            },

            // Config Actions
            updateConfig: (updates) => {
                set({ config: { ...get().config, ...updates } });
            },

            // UI Actions
            setActiveDivision: (id) => {
                set({ activeDivisionId: id });
            },

            setRaffleRunning: (running) => {
                set({ isRaffleRunning: running });
            },

            setCurrentWinner: (winner) => {
                set({ currentWinner: winner });
            },

            // Data Management
            resetAllData: () => {
                set({
                    divisions: initialDivisions,
                    participants: [],
                    winners: [],
                    config: defaultConfig,
                    activeDivisionId: null,
                    isRaffleRunning: false,
                    currentWinner: null,
                });
            },

            exportWinners: () => {
                const winners = get().winners;
                if (winners.length === 0) return "";

                const headers = ["Name", "Division", "Prize", "Date/Time"].join(",");
                const rows = winners.map((w) => {
                    const date = new Date(w.timestamp).toLocaleString();
                    return [
                        `"${w.participantName}"`,
                        `"${w.divisionName}"`,
                        `"${w.prizeLabel || ""}"`,
                        `"${date}"`,
                    ].join(",");
                });

                return [headers, ...rows].join("\n");
            },
        }),
        {
            name: "raffle-storage",
            partialize: (state) => ({
                divisions: state.divisions,
                participants: state.participants,
                winners: state.winners,
                config: state.config,
            }),
        }
    )
);
