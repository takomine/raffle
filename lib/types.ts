// Core types for the raffle system

export interface Participant {
  id: string;
  name: string;
  divisionId: string;
  isWinner: boolean;
  isExcluded: boolean;
  createdAt: number;
}

export interface Division {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface PrizeTier {
  id: string;
  label: string;
  order: number;
}

export interface RaffleConfig {
  animationSpeed: "slow" | "normal" | "fast";
  animationDuration: number; // in milliseconds
  enablePrizeTiers: boolean;
  prizeTiers: PrizeTier[];
  allowRepeatWinners: boolean;
  winnersPerDraw: number;
  excludeWinnersFromFuture: boolean;
}

export interface Winner {
  id: string;
  participantId: string;
  participantName: string;
  divisionId: string;
  divisionName: string;
  prizeLabel?: string;
  timestamp: number;
}

export interface RaffleState {
  // Data
  divisions: Division[];
  participants: Participant[];
  winners: Winner[];
  config: RaffleConfig;

  // UI State
  activeDivisionId: string | null;
  isRaffleRunning: boolean;
  currentWinner: Participant | null;

  // Actions - Divisions
  addDivision: (name: string, color: string) => void;
  updateDivision: (id: string, updates: Partial<Division>) => void;
  deleteDivision: (id: string) => void;
  reorderDivisions: (divisionIds: string[]) => void;

  // Actions - Participants
  addParticipant: (name: string, divisionId: string) => string;
  addParticipants: (names: string[], divisionId: string) => void;
  updateParticipant: (id: string, updates: Partial<Participant>) => void;
  deleteParticipant: (id: string) => void;
  deleteAllParticipants: (divisionId?: string) => void;

  // Actions - Winners
  addWinner: (participantId: string, prizeLabel?: string) => void;
  removeWinner: (winnerId: string) => void;
  clearWinners: () => void;

  // Actions - Config
  updateConfig: (updates: Partial<RaffleConfig>) => void;

  // Actions - UI
  setActiveDivision: (id: string | null) => void;
  setRaffleRunning: (running: boolean) => void;
  setCurrentWinner: (winner: Participant | null) => void;

  // Actions - Data Management
  resetAllData: () => void;
  exportWinners: () => string;
}

// Default configuration
export const defaultConfig: RaffleConfig = {
  animationSpeed: "normal",
  animationDuration: 5000,
  enablePrizeTiers: false,
  prizeTiers: [
    { id: "grand", label: "Grand Prize", order: 1 },
    { id: "second", label: "2nd Prize", order: 2 },
    { id: "third", label: "3rd Prize", order: 3 },
  ],
  allowRepeatWinners: false,
  winnersPerDraw: 1,
  excludeWinnersFromFuture: true,
};

// Default division colors
export const divisionColors = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#6366f1", // indigo
  "#14b8a6", // teal
];
