
"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDeleteDialogProps {
  dialogState: { isOpen: boolean; type: string | null, data: any | null };
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({ dialogState, onClose, onConfirm }: ConfirmDeleteDialogProps) {
  const { isOpen, type, data } = dialogState;

  if (!isOpen) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Vai esat pilnīgi pārliecināts?</AlertDialogTitle>
          <AlertDialogDescription>
            Šī darbība ir neatgriezeniska. Tā neatgriezeniski dzēsīs {' '}
            <span className="font-semibold">{data?.name}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Atcelt</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive hover:bg-destructive/90">
            Jā, dzēst
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
