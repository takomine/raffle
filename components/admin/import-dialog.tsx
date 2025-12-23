"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { Upload, FileText, AlertCircle, FileUp, Users } from "lucide-react";
import { toast } from "sonner";

export function ImportDialog() {
    const { divisions, participants, activeDivisionId, addParticipants, deleteAllParticipants } =
        useRaffleStore();

    const [isOpen, setIsOpen] = React.useState(false);
    const [inputText, setInputText] = React.useState("");
    const [selectedDivisionId, setSelectedDivisionId] = React.useState(
        activeDivisionId || divisions[0]?.id || ""
    );
    const [replaceExisting, setReplaceExisting] = React.useState(false);

    // Parse the input text into names
    const parsedNames = React.useMemo(() => {
        return inputText
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0);
    }, [inputText]);

    // Check for duplicates
    const existingNames = React.useMemo(() => {
        const currentNames = new Set(
            participants.map((p) => p.name.toLowerCase())
        );
        return parsedNames.filter((name) => currentNames.has(name.toLowerCase()));
    }, [parsedNames, participants]);

    const newNames = React.useMemo(() => {
        const currentNames = new Set(
            participants.map((p) => p.name.toLowerCase())
        );
        return parsedNames.filter((name) => !currentNames.has(name.toLowerCase()));
    }, [parsedNames, participants]);

    const handleImport = () => {
        if (parsedNames.length === 0) {
            toast.error("No names to import");
            return;
        }

        // Handle "distribute" mode - split names across all divisions
        if (selectedDivisionId === "distribute") {
            const namesPerDiv = Math.ceil(parsedNames.length / divisions.length);
            let nameIndex = 0;

            divisions.forEach((div) => {
                const divNames = parsedNames.slice(nameIndex, nameIndex + namesPerDiv);
                if (divNames.length > 0) {
                    addParticipants(divNames, div.id);
                }
                nameIndex += namesPerDiv;
            });

            toast.success(`Distributed ${parsedNames.length} participants across ${divisions.length} divisions`);
            setInputText("");
            setIsOpen(false);
            return;
        }

        if (!selectedDivisionId) {
            toast.error("Please select a division");
            return;
        }

        if (replaceExisting) {
            deleteAllParticipants(selectedDivisionId);
            addParticipants(parsedNames, selectedDivisionId);
            toast.success(`Replaced with ${parsedNames.length} participants`);
        } else {
            addParticipants(newNames, selectedDivisionId);
            if (existingNames.length > 0) {
                toast.success(
                    `Added ${newNames.length} participants (${existingNames.length} duplicates skipped)`
                );
            } else {
                toast.success(`Added ${newNames.length} participants`);
            }
        }

        setInputText("");
        setIsOpen(false);
    };

    React.useEffect(() => {
        if (isOpen) {
            setSelectedDivisionId(activeDivisionId || divisions[0]?.id || "");
        }
    }, [isOpen, activeDivisionId, divisions]);

    const selectedDiv = divisions.find((d) => d.id === selectedDivisionId);
    const isDistributeMode = selectedDivisionId === "distribute";

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Import Names
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileUp className="h-5 w-5" />
                        Import Participants
                    </DialogTitle>
                    <DialogDescription>
                        Paste a list of names, one per line. Any format is accepted.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4 flex-1 overflow-hidden flex flex-col">
                    {/* Division Selection */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Import to Division</Label>
                        <Select value={selectedDivisionId} onValueChange={setSelectedDivisionId}>
                            <SelectTrigger className="bg-muted/50 border-0">
                                <SelectValue placeholder="Select division" />
                            </SelectTrigger>
                            <SelectContent>
                                {/* Distribute option */}
                                <SelectItem value="distribute">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-3 w-3 text-muted-foreground" />
                                        <span>Distribute across all divisions</span>
                                    </div>
                                </SelectItem>

                                {/* Separator */}
                                <div className="h-px bg-border my-1" />

                                {/* Individual divisions */}
                                {divisions.map((div) => (
                                    <SelectItem key={div.id} value={div.id}>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: div.color }}
                                            />
                                            {div.name}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {isDistributeMode && (
                            <p className="text-xs text-muted-foreground">
                                Names will be evenly split across {divisions.length} division(s)
                            </p>
                        )}
                    </div>

                    {/* Text Input - Fixed height with internal scroll */}
                    <div className="space-y-2 flex-1 min-h-0 flex flex-col">
                        <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">Names (one per line)</Label>
                            {parsedNames.length > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                    {parsedNames.length} names
                                </Badge>
                            )}
                        </div>
                        <Textarea
                            placeholder={`Paste your list here...

Example:
Haynes, Arthur B.
Pelo, Brigandia
Uy, Ching C.`}
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            className="flex-1 min-h-[150px] max-h-[200px] font-mono text-sm bg-muted/30 border-muted resize-none overflow-auto"
                        />
                    </div>

                    {/* Duplicate Warning */}
                    {existingNames.length > 0 && !replaceExisting && !isDistributeMode && (
                        <div className="flex items-center gap-2 text-sm text-amber-500 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            <span>{existingNames.length} duplicate name(s) will be skipped</span>
                        </div>
                    )}

                    {/* Options - Only show when not in distribute mode */}
                    {!isDistributeMode && (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                            <div className="space-y-0.5">
                                <Label htmlFor="replace" className="text-sm font-medium cursor-pointer">
                                    Replace existing participants
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Clear all in {selectedDiv?.name || "this division"} before importing
                                </p>
                            </div>
                            <Switch
                                id="replace"
                                checked={replaceExisting}
                                onCheckedChange={setReplaceExisting}
                            />
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleImport}
                        disabled={parsedNames.length === 0 || !selectedDivisionId}
                        className="gap-2"
                    >
                        <FileText className="h-4 w-4" />
                        Import {isDistributeMode || replaceExisting ? parsedNames.length : newNames.length} Names
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
