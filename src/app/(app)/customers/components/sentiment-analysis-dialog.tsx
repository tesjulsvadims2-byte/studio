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
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { analyzeSentiment, AnalyzeSentimentOutput } from "@/ai/flows/ai-sentiment-analysis";
import type { Customer } from "@/lib/types";

interface SentimentAnalysisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer;
}

export function SentimentAnalysisDialog({ open, onOpenChange, customer }: SentimentAnalysisDialogProps) {
  const latestNote = customer.interactionHistory[customer.interactionHistory.length - 1]?.notes || "No recent notes found.";
  const [textToAnalyze, setTextToAnalyze] = useState(latestNote);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeSentimentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    try {
      const result = await analyzeSentiment({ text: textToAnalyze });
      setAnalysisResult(result);
    } catch (e) {
      setError("Failed to analyze sentiment. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return "bg-green-100 text-green-800";
      case "negative":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Sentiment Analysis</DialogTitle>
          <DialogDescription>
            Analyze the sentiment of customer communications for {customer.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            value={textToAnalyze}
            onChange={(e) => setTextToAnalyze(e.target.value)}
            rows={6}
            placeholder="Enter or paste customer communication text here."
          />
        </div>
        {analysisResult && (
          <div className="space-y-4 rounded-md border p-4">
            <h4 className="font-medium">Analysis Result</h4>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Sentiment</span>
              <Badge className={getSentimentBadge(analysisResult.sentiment)}>
                {analysisResult.sentiment}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Score</span>
              <span className="font-mono text-sm">{analysisResult.score.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Reason</span>
              <p className="text-sm">{analysisResult.reason}</p>
            </div>
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button onClick={handleAnalyze} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Analyze
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
