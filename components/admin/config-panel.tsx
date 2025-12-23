"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { PrizeTier } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Settings, Plus, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export function ConfigPanel() {
    const { config, updateConfig, resetAllData, clearWinners } = useRaffleStore();
    const [isOpen, setIsOpen] = React.useState(false);
    const [showResetConfirm, setShowResetConfirm] = React.useState(false);

    const handleSpeedChange = (value: string) => {
        const speeds = {
            slow: 8000,
            normal: 5000,
            fast: 3000,
        };
        updateConfig({
            animationSpeed: value as "slow" | "normal" | "fast",
            animationDuration: speeds[value as keyof typeof speeds],
        });
    };

    const handleAddPrizeTier = () => {
        const newTier: PrizeTier = {
            id: Math.random().toString(36).substring(2, 9),
            label: `Prize ${config.prizeTiers.length + 1}`,
            order: config.prizeTiers.length,
        };
        updateConfig({ prizeTiers: [...config.prizeTiers, newTier] });
    };

    const handleUpdatePrizeTier = (id: string, label: string) => {
        updateConfig({
            prizeTiers: config.prizeTiers.map((tier) =>
                tier.id === id ? { ...tier, label } : tier
            ),
        });
    };

    const handleDeletePrizeTier = (id: string) => {
        if (config.prizeTiers.length <= 1) {
            toast.error("Must have at least one prize tier");
            return;
        }
        updateConfig({
            prizeTiers: config.prizeTiers.filter((tier) => tier.id !== id),
        });
    };

    const handleReset = () => {
        resetAllData();
        toast.success("All data has been reset");
        setShowResetConfirm(false);
        setIsOpen(false);
    };

    const handleClearWinners = () => {
        clearWinners();
        toast.success("Winner history cleared");
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Settings className="h-4 w-4" />
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Raffle Settings</DialogTitle>
                        <DialogDescription>Configure raffle options and behavior.</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Animation Speed */}
                        <div className="space-y-3">
                            <Label>Animation Speed</Label>
                            <Select value={config.animationSpeed} onValueChange={handleSpeedChange}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="slow">Slow (~8 seconds)</SelectItem>
                                    <SelectItem value="normal">Normal (~5 seconds)</SelectItem>
                                    <SelectItem value="fast">Fast (~3 seconds)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Separator />

                        {/* Winners per Draw */}
                        <div className="space-y-3">
                            <Label>Winners per Draw</Label>
                            <div className="flex items-center gap-4">
                                <Slider
                                    value={[config.winnersPerDraw]}
                                    onValueChange={([value]) => updateConfig({ winnersPerDraw: value })}
                                    min={1}
                                    max={5}
                                    step={1}
                                    className="flex-1"
                                />
                                <span className="w-8 text-center font-mono">{config.winnersPerDraw}</span>
                            </div>
                        </div>

                        <Separator />

                        {/* Allow Repeat Winners */}
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Allow Repeat Winners</Label>
                                <p className="text-xs text-muted-foreground">
                                    Winners can be selected again in future draws
                                </p>
                            </div>
                            <Switch
                                checked={config.allowRepeatWinners}
                                onCheckedChange={(checked) =>
                                    updateConfig({
                                        allowRepeatWinners: checked,
                                        excludeWinnersFromFuture: !checked,
                                    })
                                }
                            />
                        </div>

                        <Separator />

                        {/* Prize Tiers */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Prize Tiers</Label>
                                    <p className="text-xs text-muted-foreground">
                                        Assign prize labels when selecting winners
                                    </p>
                                </div>
                                <Switch
                                    checked={config.enablePrizeTiers}
                                    onCheckedChange={(checked) => updateConfig({ enablePrizeTiers: checked })}
                                />
                            </div>

                            {config.enablePrizeTiers && (
                                <div className="space-y-2 pt-2">
                                    {config.prizeTiers.map((tier, index) => (
                                        <div key={tier.id} className="flex items-center gap-2">
                                            <span className="text-sm text-muted-foreground w-6">{index + 1}.</span>
                                            <Input
                                                value={tier.label}
                                                onChange={(e) => handleUpdatePrizeTier(tier.id, e.target.value)}
                                                className="flex-1"
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive"
                                                onClick={() => handleDeletePrizeTier(tier.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleAddPrizeTier}
                                        className="w-full gap-2"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Add Prize Tier
                                    </Button>
                                </div>
                            )}
                        </div>

                        <Separator />

                        {/* Data Management */}
                        <div className="space-y-3">
                            <Label>Data Management</Label>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClearWinners}
                                    className="flex-1"
                                >
                                    Clear Winners
                                </Button>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setShowResetConfirm(true)}
                                    className="flex-1 gap-2"
                                >
                                    <AlertTriangle className="h-4 w-4" />
                                    Reset All
                                </Button>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setIsOpen(false)}>Done</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reset Confirmation Dialog */}
            <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reset All Data?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete all divisions, participants, winners, and settings.
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowResetConfirm(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleReset}>
                            Yes, Reset Everything
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
