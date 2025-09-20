
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, User, Hash, FileCheck, FilePlus } from "lucide-react";
import type { Quote } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface QuoteDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quote: Quote;
  onGenerateInvoice: (quote: Quote) => void;
}

export function QuoteDetailsDialog({ open, onOpenChange, quote, onGenerateInvoice }: QuoteDetailsDialogProps) {
  const subtotal = quote.items.reduce((acc, item) => acc + (item.price || 0) * item.quantity, 0);
  const vat = subtotal * 0.21;
  const total = subtotal + vat;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Детали предложения</DialogTitle>
          <DialogDescription>
            Просмотр всех деталей для предложения #{quote.id}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="w-4 h-4" />
              <span>Клиент:</span>
              <strong className="text-foreground">{quote.customerName}</strong>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Дата:</span>
              <strong className="text-foreground">{new Date(quote.createdAt).toLocaleDateString()}</strong>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Hash className="w-4 h-4" />
              <span>Статус:</span>
              <Badge variant={quote.status === "Accepted" ? "default" : "secondary"}>{quote.status}</Badge>
            </div>
          </div>
          
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Описание</TableHead>
                  <TableHead className="text-center">Количество</TableHead>
                  <TableHead className="text-right">Цена за ед.</TableHead>
                  <TableHead className="text-right">Итого</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quote.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{item.description}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-right">€{(item.price || 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">€{((item.price || 0) * item.quantity).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>Сумма без НДС:</span>
                <span>€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>НДС (21%):</span>
                <span>€{vat.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>ИТОГО:</span>
                <span>€{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
            {quote.invoiceId ? (
                <div className="flex items-center gap-2 text-green-600 font-medium">
                    <FileCheck className="h-4 w-4" />
                    <span>Счет создан (ID: {quote.invoiceId})</span>
                     <Button variant="secondary" size="sm" onClick={() => { /* Logic to view invoice */ }}>Просмотреть счет</Button>
                </div>
            ) : (
                <Button onClick={() => onGenerateInvoice(quote)}>
                    <FilePlus className="mr-2 h-4 w-4" />
                    Создать счет из этого предложения
                </Button>
            )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
