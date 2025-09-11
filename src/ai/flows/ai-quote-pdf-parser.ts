'use server';

/**
 * @fileOverview An AI agent for parsing quote PDFs.
 *
 * - parseQuotePdf - A function that handles the quote PDF parsing process.
 * - ParseQuotePdfInput - The input type for the parseQuotePdf function.
 * - ParseQuotePdfOutput - The return type for the parseQuotePdf function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ParseQuotePdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF file of a quote, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ParseQuotePdfInput = z.infer<typeof ParseQuotePdfInputSchema>;

const ParsedQuoteItemSchema = z.object({
  description: z.string().describe("The description of the line item."),
  quantity: z.number().describe("The quantity of the line item."),
  price: z.number().describe("The unit price of the line item."),
  total: z.number().describe("The total price for the line item."),
});

const ParsedQuoteSchema = z.object({
    quoteId: z.string().describe("The ID or number of the quote."),
    customerName: z.string().describe("The full name of the customer."),
    customerEmail: z.string().optional().describe("The email address of the customer."),
    customerAddress: z.string().optional().describe("The full address of the customer."),
    date: z.string().describe("The date the quote was issued."),
    items: z.array(ParsedQuoteItemSchema).describe("An array of line items in the quote."),
    totalAmount: z.number().describe("The total amount of the quote."),
});

export const ParseQuotePdfOutputSchema = z.object({
  parsedQuote: ParsedQuoteSchema,
});
export type ParseQuotePdfOutput = z.infer<typeof ParseQuotePdfOutputSchema>;


export async function parseQuotePdf(input: ParseQuotePdfInput): Promise<ParseQuotePdfOutput> {
  // In a real app, you'd save the new/updated customer and quote to a database here.
  // For this demo, we are just returning the parsed data.
  return parseQuotePdfFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseQuotePdfPrompt',
  input: {schema: ParseQuotePdfInputSchema},
  output: {schema: ParseQuotePdfOutputSchema},
  prompt: `You are an expert data entry clerk specializing in parsing window and door installation quotes from PDF documents.

Your task is to extract the following information from the provided PDF quote:
- Quote ID
- Customer Name
- Customer Email
- Customer Address
- Quote Date
- Line Items (including description, quantity, price, and total for each)
- Total Amount

Analyze the document carefully and return the data in the specified JSON format. If a field is not present, you can omit it.

Quote PDF: {{media url=pdfDataUri}}`,
});


const parseQuotePdfFlow = ai.defineFlow(
  {
    name: 'parseQuotePdfFlow',
    inputSchema: ParseQuotePdfInputSchema,
    outputSchema: ParseQuotePdfOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    
    // Here you would typically add logic to interact with your database.
    // 1. Check if customer exists by email or name.
    // 2. If not, create a new customer.
    // 3. Create a new quote with status 'Pending' and associate it with the customer.
    // For this prototype, we'll just return the parsed data.
    
    return output!;
  }
);
