"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { DivisionTabs } from "@/components/admin/division-tabs";
import { ParticipantTable } from "@/components/admin/participant-table";
import { ImportDialog } from "@/components/admin/import-dialog";
import { ConfigPanel } from "@/components/admin/config-panel";
import { ExportButton } from "@/components/admin/export-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import {
    Settings,
    Users,
    Trophy,
    Play,
    UserCheck,
    LayoutDashboard,
    Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
    const { divisions, participants, winners, activeDivisionId } =
        useRaffleStore();

    // Get counts
    const getDivisionParticipantCount = (divisionId: string) => {
        return participants.filter((p) => p.divisionId === divisionId).length;
    };

    const getActiveParticipants = () => {
        if (!activeDivisionId) return participants;
        return participants.filter((p) => p.divisionId === activeDivisionId);
    };

    const totalParticipants = participants.length;
    const totalWinners = winners.length;
    const eligibleCount = participants.filter((p) => !p.isWinner && !p.isExcluded).length;

    // Stats card data
    const statsCards = [
        {
            label: "Divisions",
            value: divisions.length,
            icon: Settings,
            gradient: "from-violet-500 to-purple-600",
            bgGlow: "bg-violet-500/20",
        },
        {
            label: "Total Participants",
            value: totalParticipants,
            icon: Users,
            gradient: "from-blue-500 to-cyan-600",
            bgGlow: "bg-blue-500/20",
        },
        {
            label: "Eligible",
            value: eligibleCount,
            icon: UserCheck,
            gradient: "from-emerald-500 to-green-600",
            bgGlow: "bg-emerald-500/20",
        },
        {
            label: "Winners",
            value: totalWinners,
            icon: Trophy,
            gradient: "from-amber-500 to-orange-600",
            bgGlow: "bg-amber-500/20",
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <Toaster richColors position="top-right" />

            {/* Header */}
            <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
                <div className="flex h-16 items-center justify-between px-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
                            <LayoutDashboard className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold leading-none">Raffle Admin</h1>
                            <p className="text-xs text-muted-foreground">
                                Manage divisions & participants
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <ExportButton />
                        <ConfigPanel />
                        <Link href="/">
                            <Button className="gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700">
                                <Play className="h-4 w-4" />
                                Launch Raffle
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="px-6 py-6 space-y-6">
                {/* Stats Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statsCards.map((stat) => (
                        <Card
                            key={stat.label}
                            className="relative overflow-hidden border-0 bg-card/50"
                        >
                            {/* Background glow */}
                            <div
                                className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 ${stat.bgGlow}`}
                            />
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <p className="text-sm text-muted-foreground font-medium">
                                            {stat.label}
                                        </p>
                                        <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                                    </div>
                                    <div
                                        className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}
                                    >
                                        <stat.icon className="h-5 w-5 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Main Content Card */}
                <Card className="border-0 bg-card/50 overflow-hidden">
                    {/* Card Header with Divisions */}
                    <div className="p-5 border-b bg-muted/30">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex-1 overflow-x-auto pb-2 lg:pb-0">
                                <DivisionTabs />
                            </div>
                            <div className="flex-shrink-0">
                                <ImportDialog />
                            </div>
                        </div>
                    </div>

                    {/* Participant Table */}
                    <div className="p-5">
                        <ParticipantTable participants={getActiveParticipants()} />
                    </div>
                </Card>

                {/* Quick Tips */}
                {participants.length === 0 && (
                    <Card className="border-dashed border-2 bg-transparent">
                        <CardContent className="py-12 text-center">
                            <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center">
                                <Sparkles className="h-8 w-8 text-violet-400" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">Get Started</h3>
                            <p className="text-muted-foreground text-sm max-w-md mx-auto mb-4">
                                Import your participants by clicking the "Import Names" button above.
                                You can paste names directly from Excel or any text document.
                            </p>
                            <ImportDialog />
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}
