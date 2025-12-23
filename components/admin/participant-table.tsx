"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { Participant } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, Pencil, Trash2, Trophy, Ban, UserPlus, UserX } from "lucide-react";
import { toast } from "sonner";

interface ParticipantTableProps {
    participants: Participant[];
}

export function ParticipantTable({ participants }: ParticipantTableProps) {
    const {
        divisions,
        activeDivisionId,
        addParticipant,
        updateParticipant,
        deleteParticipant,
    } = useRaffleStore();

    const [search, setSearch] = React.useState("");
    const [isAddOpen, setIsAddOpen] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [editingParticipant, setEditingParticipant] = React.useState<Participant | null>(null);

    const [newName, setNewName] = React.useState("");
    const [newDivisionId, setNewDivisionId] = React.useState(activeDivisionId || divisions[0]?.id || "");

    // Filter participants by search
    const filteredParticipants = participants.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    // Get division info
    const getDivision = (divId: string) => {
        return divisions.find((d) => d.id === divId);
    };

    const handleAddParticipant = () => {
        if (!newName.trim()) {
            toast.error("Please enter a name");
            return;
        }
        if (!newDivisionId) {
            toast.error("Please select a division");
            return;
        }
        addParticipant(newName.trim(), newDivisionId);
        toast.success(`Added "${newName.trim()}"`);
        setNewName("");
        setIsAddOpen(false);
    };

    const handleEditParticipant = () => {
        if (!editingParticipant || !newName.trim()) return;
        updateParticipant(editingParticipant.id, {
            name: newName.trim(),
            divisionId: newDivisionId,
        });
        toast.success("Participant updated");
        setIsEditOpen(false);
        setEditingParticipant(null);
    };

    const handleDelete = (participant: Participant) => {
        deleteParticipant(participant.id);
        toast.success(`Removed "${participant.name}"`);
    };

    const toggleExclude = (participant: Participant) => {
        updateParticipant(participant.id, { isExcluded: !participant.isExcluded });
        toast.success(
            participant.isExcluded
                ? `"${participant.name}" is now eligible`
                : `"${participant.name}" is now excluded`
        );
    };

    const openEdit = (participant: Participant) => {
        setEditingParticipant(participant);
        setNewName(participant.name);
        setNewDivisionId(participant.divisionId);
        setIsEditOpen(true);
    };

    // Update division when active changes
    React.useEffect(() => {
        if (activeDivisionId) {
            setNewDivisionId(activeDivisionId);
        }
    }, [activeDivisionId]);

    return (
        <div className="space-y-4">
            {/* Search and Add */}
            <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search participants..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                    />
                </div>
                <Button onClick={() => setIsAddOpen(true)} className="gap-2" size="sm">
                    <UserPlus className="h-4 w-4" />
                    Add Participant
                </Button>
            </div>

            {/* Participant List */}
            <ScrollArea className="h-[450px]">
                {filteredParticipants.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                            <UserX className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <p className="text-muted-foreground">
                            {search ? "No participants found" : "No participants yet"}
                        </p>
                        {!search && (
                            <p className="text-sm text-muted-foreground/70 mt-1">
                                Import or add participants to get started
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredParticipants.map((participant, index) => {
                            const div = getDivision(participant.divisionId);
                            return (
                                <div
                                    key={participant.id}
                                    className={`
                    group flex items-center gap-4 p-3 rounded-xl
                    transition-all duration-200
                    ${participant.isExcluded ? "opacity-50" : ""}
                    hover:bg-muted/50
                  `}
                                >
                                    {/* Number */}
                                    <span className="w-8 text-center text-sm font-mono text-muted-foreground">
                                        {index + 1}
                                    </span>

                                    {/* Name & Division */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{participant.name}</p>
                                        {div && (
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ backgroundColor: div.color }}
                                                />
                                                <span className="text-xs text-muted-foreground">
                                                    {div.name}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div className="flex-shrink-0">
                                        {participant.isWinner && (
                                            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 gap-1">
                                                <Trophy className="h-3 w-3" />
                                                Winner
                                            </Badge>
                                        )}
                                        {participant.isExcluded && (
                                            <Badge variant="secondary" className="gap-1">
                                                <Ban className="h-3 w-3" />
                                                Excluded
                                            </Badge>
                                        )}
                                        {!participant.isWinner && !participant.isExcluded && (
                                            <Badge
                                                variant="outline"
                                                className="text-emerald-500 border-emerald-500/30 bg-emerald-500/10"
                                            >
                                                Eligible
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex-shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-full"
                                            onClick={() => toggleExclude(participant)}
                                            title={participant.isExcluded ? "Include" : "Exclude"}
                                        >
                                            <Ban className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-full"
                                            onClick={() => openEdit(participant)}
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
                                            onClick={() => handleDelete(participant)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </ScrollArea>

            {/* Add Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Participant</DialogTitle>
                        <DialogDescription>Add a single participant to the raffle.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="participant-name">Name</Label>
                            <Input
                                id="participant-name"
                                placeholder="Enter name..."
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleAddParticipant()}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Division</Label>
                            <Select value={newDivisionId} onValueChange={setNewDivisionId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select division" />
                                </SelectTrigger>
                                <SelectContent>
                                    {divisions.map((div) => (
                                        <SelectItem key={div.id} value={div.id}>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ backgroundColor: div.color }}
                                                />
                                                {div.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddParticipant}>Add Participant</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Participant</DialogTitle>
                        <DialogDescription>Update participant details.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-participant-name">Name</Label>
                            <Input
                                id="edit-participant-name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleEditParticipant()}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Division</Label>
                            <Select value={newDivisionId} onValueChange={setNewDivisionId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select division" />
                                </SelectTrigger>
                                <SelectContent>
                                    {divisions.map((div) => (
                                        <SelectItem key={div.id} value={div.id}>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ backgroundColor: div.color }}
                                                />
                                                {div.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleEditParticipant}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
