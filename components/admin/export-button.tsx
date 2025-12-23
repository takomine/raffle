"use client";

import * as React from "react";
import { useRaffleStore } from "@/lib/raffle-store";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export function ExportButton() {
    const { winners, exportWinners } = useRaffleStore();
    const [copied, setCopied] = React.useState(false);

    const handleExportCSV = () => {
        if (winners.length === 0) {
            toast.error("No winners to export");
            return;
        }

        const csv = exportWinners();
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `raffle-winners-${Date.now()}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast.success("Winners exported to CSV");
    };

    const handleCopyClipboard = async () => {
        if (winners.length === 0) {
            toast.error("No winners to copy");
            return;
        }

        const text = winners
            .map(
                (w, i) =>
                    `${i + 1}. ${w.participantName} (${w.divisionName})${w.prizeLabel ? ` - ${w.prizeLabel}` : ""
                    }`
            )
            .join("\n");

        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            toast.success("Winners copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error("Failed to copy to clipboard");
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportCSV} className="gap-2">
                    <FileSpreadsheet className="h-4 w-4" />
                    Export to CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleCopyClipboard} className="gap-2">
                    {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                    ) : (
                        <Copy className="h-4 w-4" />
                    )}
                    Copy to Clipboard
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
