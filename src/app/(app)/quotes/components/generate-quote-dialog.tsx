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
        setError("Please describe the customer's needs.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setQuoteDraft(null);
    try {
      const result = await generateQuote({ customerNeeds });
      setQuoteDraft(result);
    } catch (e) {
      setError("Failed to generate quote. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (quoteDraft?.quoteDraft) {
      navigator.clipboard.writeText(quoteDraft.quoteDraft);
      toast({
        title: "Copied to clipboard!",
        description: "The draft quote has been copied.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>AI-Assisted Quote Generation</DialogTitle>
          <DialogDescription>
            Describe the customer's needs in plain language, and our AI will generate a draft quote.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            value={customerNeeds}
            onChange={(e) => setCustomerNeeds(e.target.value)}
            rows={6}
            placeholder="e.g., 'A customer needs 5 standard-sized vinyl windows for their living room and a new sliding patio door. They are interested in our energy-efficient options.'"
          />
        </div>
        {quoteDraft && (
          <div className="space-y-2 rounded-md border p-4 relative bg-secondary/50">
            <h4 className="font-medium">Generated Draft</h4>
            <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-7 w-7" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy</span>
            </Button>
            <pre className="whitespace-pre-wrap text-sm font-sans">{quoteDraft.quoteDraft}</pre>
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Draft
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
