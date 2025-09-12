"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy } from "lucide-react";
import { generateQuote, AIQuoteOutput } from "@/ai/flows/ai-quote-generation";

interface GenerateQuoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GenerateQuoteDialog({ open, onOpenChange }: GenerateQuoteDialogProps) {
  const [customerNeeds, setCustomerNeeds] = useState("");
  const [quoteDraft, setQuoteDraft] = useState<AIQuoteOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!customerNeeds.trim()) {
        setError("Пожалуйста, опишите потребности клиента.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setQuoteDraft(null);
    try {
      const result = await generateQuote({ customerNeeds });
      setQuoteDraft(result);
    } catch (e) {
      setError("Не удалось создать предложение. Пожалуйста, попробуйте еще раз.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (quoteDraft?.quoteDraft) {
      navigator.clipboard.writeText(quoteDraft.quoteDraft);
      toast({
        title: "Скопировано в буфер обмена!",
        description: "Черновик предложения был скопирован.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Создание предложения с помощью AI</DialogTitle>
          <DialogDescription>
            Опишите потребности клиента простым языком, и наш AI создаст черновик предложения.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            value={customerNeeds}
            onChange={(e) => setCustomerNeeds(e.target.value)}
            rows={6}
            placeholder="например, 'Клиенту нужно 5 виниловых окон стандартного размера для гостиной и новая раздвижная дверь на патио. Он интересуется нашими энергоэффективными вариантами.'"
          />
        </div>
        {quoteDraft && (
          <div className="space-y-2 rounded-md border p-4 relative bg-secondary/50">
            <h4 className="font-medium">Созданный черновик</h4>
            <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-7 w-7" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
                <span className="sr-only">Копировать</span>
            </Button>
            <pre className="whitespace-pre-wrap text-sm font-sans">{quoteDraft.quoteDraft}</pre>
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Создать черновик
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
