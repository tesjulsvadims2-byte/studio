'use server';

/**
 * @fileOverview Generates draft quotes from natural language input using Gemini AI.
 *
 * - generateQuote - A function that generates a quote based on customer needs.
 * - AIQuoteInput - The input type for the generateQuote function.
 * - AIQuoteOutput - The return type for the generateQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIQuoteInputSchema = z.object({
  customerNeeds: z
    .string()
    .describe('A description of the customer needs for windows and doors.'),
});
export type AIQuoteInput = z.infer<typeof AIQuoteInputSchema>;

const AIQuoteOutputSchema = z.object({
  quoteDraft: z.string().describe('A draft quote generated from the customer needs.'),
});
export type AIQuoteOutput = z.infer<typeof AIQuoteOutputSchema>;

export async function generateQuote(input: AIQuoteInput): Promise<AIQuoteOutput> {
  return generateQuoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuotePrompt',
  input: {schema: AIQuoteInputSchema},
  output: {schema: AIQuoteOutputSchema},
  prompt: `You are an expert salesperson specializing in window and door solutions.

You will generate a draft quote based on the customer's needs, including window/door specs, suitable pricing, and a clear breakdown.

Customer Needs: {{{customerNeeds}}}`,
});

const generateQuoteFlow = ai.defineFlow(
  {
    name: 'generateQuoteFlow',
    inputSchema: AIQuoteInputSchema,
    outputSchema: AIQuoteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
