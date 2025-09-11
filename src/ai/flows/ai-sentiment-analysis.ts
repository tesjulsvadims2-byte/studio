'use server';

/**
 * @fileOverview An AI agent for analyzing customer communication sentiment.
 *
 * - analyzeSentiment - A function that analyzes the sentiment of customer communication.
 * - AnalyzeSentimentInput - The input type for the analyzeSentiment function.
 * - AnalyzeSentimentOutput - The return type for the analyzeSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSentimentInputSchema = z.object({
  text: z
    .string()
    .describe('The customer communication text to analyze.'),
});
export type AnalyzeSentimentInput = z.infer<typeof AnalyzeSentimentInputSchema>;

const AnalyzeSentimentOutputSchema = z.object({
  sentiment: z.string().describe('The sentiment of the customer communication (positive, negative, or neutral).'),
  score: z.number().describe('A numerical score indicating the strength of the sentiment, ranging from -1 to 1.'),
  reason: z.string().optional().describe('The reason for the identified sentiment.'),
});
export type AnalyzeSentimentOutput = z.infer<typeof AnalyzeSentimentOutputSchema>;

export async function analyzeSentiment(input: AnalyzeSentimentInput): Promise<AnalyzeSentimentOutput> {
  return analyzeSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSentimentPrompt',
  input: {schema: AnalyzeSentimentInputSchema},
  output: {schema: AnalyzeSentimentOutputSchema},
  prompt: `You are a sentiment analysis expert. Analyze the following customer communication text and determine its sentiment.

Text: {{{text}}}

Respond with the sentiment (positive, negative, or neutral), a score between -1 and 1 (where -1 is very negative and 1 is very positive), and the reason for the sentiment.

Output in JSON format:
{
  "sentiment": "<sentiment>",
  "score": <score>,
  "reason": "<reason>"
}`,
});

const analyzeSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeSentimentFlow',
    inputSchema: AnalyzeSentimentInputSchema,
    outputSchema: AnalyzeSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
