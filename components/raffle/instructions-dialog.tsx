"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
    HelpCircle,
    Settings,
    Upload,
    Users,
    Play,
    Trophy,
    Layers,
    Download,
} from "lucide-react";

export function InstructionsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon" title="Instructions">
                    <HelpCircle className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl">How to Use the Raffle System</DialogTitle>
                    <DialogDescription>
                        A quick guide to setting up and running your raffle
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Step 1 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">1</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Settings className="h-4 w-4" />
                                Go to Admin Panel
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Click the <strong>gear icon (⚙️)</strong> in the top right to access the admin panel where you can manage departments and participants.
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 2 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">2</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Layers className="h-4 w-4" />
                                Set Up Departments
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Create departments (e.g., HR, IT, Finance) using the <strong>+ Add Department</strong> button. Each department can have its own color for easy identification.
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 3 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">3</span>
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Upload className="h-4 w-4" />
                                Import Participants
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Click <strong>Import Names</strong> and paste your participant list. Names should be one per line, in any format:
                            </p>
                            <div className="bg-muted/50 rounded-lg p-3 font-mono text-xs">
                                Haynes, Arthur B.<br />
                                Pelo, Brigandia<br />
                                Uy, Ching C.
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 4 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">4</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                Select Department (Optional)
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Use the dropdown in the header to filter by department, or select <strong>All Departments</strong> to include everyone in the draw.
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 5 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">5</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Play className="h-4 w-4" />
                                Start the Raffle
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Click the <strong>SPIN</strong> button to start the animation. The system will randomly cycle through names before revealing the winner.
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 6 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">6</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Trophy className="h-4 w-4" />
                                Confirm or Re-spin
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                After a winner is selected, click <strong>Confirm Winner</strong> to add them to the winner list, or <strong>Re-spin</strong> to draw again.
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 7 */}
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">7</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Download className="h-4 w-4" />
                                Export Winners
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                In the admin panel, use the <strong>Export</strong> button to download winners as CSV or copy them to clipboard.
                            </p>
                        </div>
                    </div>

                    {/* Tips */}
                    <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
                        <h4 className="font-semibold text-primary mb-2">💡 Tips</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Use <strong>fullscreen mode</strong> (↗️ icon) for presentations</li>
                            <li>• Winners are automatically excluded from future draws by default</li>
                            <li>• Configure prize tiers and animation speed in the settings</li>
                            <li>• Data is saved locally in your browser</li>
                        </ul>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
