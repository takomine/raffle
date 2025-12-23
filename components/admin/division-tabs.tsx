"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { divisionColors } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

export function DivisionTabs() {
    const {
        divisions,
        participants,
        activeDivisionId,
        setActiveDivision,
        addDivision,
        updateDivision,
        deleteDivision,
    } = useRaffleStore();

    const [isAddOpen, setIsAddOpen] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [editingDiv, setEditingDiv] = React.useState<string | null>(null);
    const [newName, setNewName] = React.useState("");
    const [selectedColor, setSelectedColor] = React.useState(divisionColors[0]);

    const getDivisionCount = (divId: string) => {
        return participants.filter((p) => p.divisionId === divId).length;
    };

    const handleAdd = () => {
        if (!newName.trim()) {
            toast.error("Please enter a division name");
            return;
        }
        addDivision(newName.trim(), selectedColor);
        toast.success(`Division "${newName}" added`);
        setNewName("");
        setSelectedColor(divisionColors[0]);
        setIsAddOpen(false);
    };

    const handleEdit = () => {
        if (!editingDiv || !newName.trim()) return;
        updateDivision(editingDiv, { name: newName.trim(), color: selectedColor });
        toast.success("Division updated");
        setNewName("");
        setEditingDiv(null);
        setIsEditOpen(false);
    };

    const handleDelete = (id: string, name: string) => {
        const count = getDivisionCount(id);
        if (count > 0) {
            toast.error(`Cannot delete "${name}" - it has ${count} participants`);
            return;
        }
        deleteDivision(id);
        toast.success(`Division "${name}" deleted`);
    };

    const openEdit = (div: { id: string; name: string; color: string }) => {
        setEditingDiv(div.id);
        setNewName(div.name);
        setSelectedColor(div.color);
        setIsEditOpen(true);
    };

    return (
        <div className="flex items-center gap-2 flex-wrap">
            {/* All Participants Tab */}
            <button
                onClick={() => setActiveDivision(null)}
                className={`
          inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
          transition-all duration-200
          ${activeDivisionId === null
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }
        `}
            >
                <Users className="h-4 w-4" />
                All
                <Badge
                    variant="secondary"
                    className={`ml-1 ${activeDivisionId === null ? "bg-white/20 text-white" : ""
                        }`}
                >
                    {participants.length}
                </Badge>
            </button>

            {/* Division Tabs */}
            {divisions.map((div) => {
                const isActive = activeDivisionId === div.id;
                const count = getDivisionCount(div.id);
                return (
                    <div key={div.id} className="flex items-center gap-1 group">
                        <button
                            onClick={() => setActiveDivision(div.id)}
                            className={`
                inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
                transition-all duration-200
                ${isActive
                                    ? "text-white shadow-lg"
                                    : "bg-muted/50 hover:bg-muted"
                                }
              `}
                            style={{
                                backgroundColor: isActive ? div.color : undefined,
                                boxShadow: isActive ? `0 4px 14px ${div.color}40` : undefined,
                                color: isActive ? "white" : div.color,
                            }}
                        >
                            <span
                                className="w-2.5 h-2.5 rounded-full ring-2 ring-white/30"
                                style={{ backgroundColor: isActive ? "white" : div.color }}
                            />
                            {div.name}
                            <Badge
                                variant="secondary"
                                className={isActive ? "bg-white/20 text-white" : ""}
                                style={{
                                    backgroundColor: isActive ? undefined : `${div.color}15`,
                                    color: isActive ? undefined : div.color,
                                }}
                            >
                                {count}
                            </Badge>
                        </button>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full"
                                onClick={() => openEdit(div)}
                            >
                                <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full text-destructive hover:text-destructive"
                                onClick={() => handleDelete(div.id, div.name)}
                            >
                                <Trash2 className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                );
            })}

            {/* Add Division Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogTrigger asChild>
                    <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border-2 border-dashed border-muted-foreground/30 text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                        <Plus className="h-4 w-4" />
                        Add Division
                    </button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Division</DialogTitle>
                        <DialogDescription>
                            Create a new division to group participants.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g., Marketing"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <div className="flex flex-wrap gap-2">
                                {divisionColors.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`w-9 h-9 rounded-full border-2 transition-all hover:scale-110 ${selectedColor === color
                                            ? "border-foreground scale-110 ring-2 ring-offset-2 ring-offset-background"
                                            : "border-transparent"
                                            }`}
                                        style={{
                                            backgroundColor: color,
                                            boxShadow: selectedColor === color ? `0 0 0 2px ${color}` : undefined,
                                        }}
                                        onClick={() => setSelectedColor(color)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAdd}>Add Division</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Division Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Division</DialogTitle>
                        <DialogDescription>
                            Update division name and color.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Name</Label>
                            <Input
                                id="edit-name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleEdit()}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <div className="flex flex-wrap gap-2">
                                {divisionColors.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`w-9 h-9 rounded-full border-2 transition-all hover:scale-110 ${selectedColor === color
                                            ? "border-foreground scale-110 ring-2 ring-offset-2 ring-offset-background"
                                            : "border-transparent"
                                            }`}
                                        style={{
                                            backgroundColor: color,
                                            boxShadow: selectedColor === color ? `0 0 0 2px ${color}` : undefined,
                                        }}
                                        onClick={() => setSelectedColor(color)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
