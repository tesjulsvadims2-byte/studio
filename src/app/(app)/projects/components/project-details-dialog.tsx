
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Users, DollarSign } from "lucide-react";
import type { Project } from "@/lib/types";

interface ProjectDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
}

export function ProjectDetailsDialog({ open, onOpenChange, project }: ProjectDetailsDialogProps) {
    
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
          return "bg-green-500/20 text-green-700 border-green-500/20";
      case 'in progress':
          return "bg-blue-500/20 text-blue-700 border-blue-500/20";
      case 'not started':
          return "bg-gray-100 text-gray-700";
      case 'on hold':
          return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl">{project.name}</DialogTitle>
          <DialogDescription>
            Details for project ID: {project.id}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Status</h3>
                <Badge className={getStatusBadge(project.status)}>{project.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="w-4 h-4" />
                    <span>Customer:</span>
                    <strong className="text-foreground">{project.customerName}</strong>
                </div>
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>Assigned Team:</span>
                    <strong className="text-foreground">{project.assignedTeamName}</strong>
                </div>
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Start Date:</span>
                    <strong className="text-foreground">{new Date(project.startDate).toLocaleDateString()}</strong>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Due Date:</span>
                    <strong className="text-foreground">{new Date(project.dueDate).toLocaleDateString()}</strong>
                </div>
            </div>
             {project.quoteAmount && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <DollarSign className="w-4 h-4" />
                    <span>Original Quote Amount:</span>
                    <strong className="text-foreground">
                        {new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(project.quoteAmount)}
                    </strong>
                </div>
             )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
