'use server';

/**
 * @fileOverview An AI agent for parsing quote PDFs and creating records in the database.
 *
 * - parseQuotePdf - A function that handles the quote PDF parsing and database interaction.
 * - ParseQuotePdfInput - The input type for the parseQuotePdf function.
 * - ParseQuotePdfOutput - The return type for the parseQuotePdf function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { collection, query, where, getDocs, addDoc, doc, setDoc } from "firebase/firestore";
import { db } from '@/lib/firebase';
import type { Customer, Quote } from '@/lib/types';


const ParseQuotePdfInputSchema = z.object({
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

const ParseQuotePdfOutputSchema = z.object({
  parsedQuote: ParsedQuoteSchema,
  customerId: z.string(),
  quoteId: z.string(),
  isNewCustomer: z.boolean(),
});
export type ParseQuotePdfOutput = z.infer<typeof ParseQuotePdfOutputSchema>;


export async function parseQuotePdf(input: ParseQuotePdfInput): Promise<ParseQuotePdfOutput> {
  return parseQuotePdfFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseQuotePdfPrompt',
  input: {schema: ParseQuotePdfInputSchema},
  output: {schema: z.object({ parsedQuote: ParsedQuoteSchema })},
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
    if (!output) {
        throw new Error("AI failed to parse the document.");
    }
    const { parsedQuote } = output;

    // 1. Check if customer exists by name.
    const customersRef = collection(db, "customers");
    const q = query(customersRef, where("name", "==", parsedQuote.customerName));
    const querySnapshot = await getDocs(q);

    let customerId: string;
    let isNewCustomer = false;

    if (querySnapshot.empty) {
        // 2. If not, create a new customer.
        const newCustomerData = {
            name: parsedQuote.customerName,
            email: parsedQuote.customerEmail || "",
            type: 'Residential', // Default value
            status: 'Lead',
            interactionHistory: [{
                date: new Date().toISOString().split('T')[0],
                type: 'Other',
                notes: `Customer profile created from imported quote #${parsedQuote.quoteId}.`
            }],
            revenue: 0,
            avatar: String(Math.floor(Math.random() * 50) + 1), // Random avatar
        };
        const docRef = await addDoc(customersRef, newCustomerData);
        customerId = docRef.id;
        isNewCustomer = true;
    } else {
        // Customer exists, use their ID.
        customerId = querySnapshot.docs[0].id;
    }

    // 3. Create a new quote and associate it with the customer.
    const newQuoteData: Omit<Quote, 'id'> = {
        customerId: customerId,
        customerName: parsedQuote.customerName,
        amount: parsedQuote.totalAmount,
        status: 'Pending',
        createdAt: new Date(parsedQuote.date).toISOString(),
        items: parsedQuote.items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            price: item.price
        }))
    };
    
    // We'll use the parsed quote ID for the document ID if provided
    const quoteRef = doc(db, "quotes", parsedQuote.quoteId);
    await setDoc(quoteRef, newQuoteData);

    return {
        parsedQuote,
        customerId,
        quoteId: parsedQuote.quoteId,
        isNewCustomer
    };
  }
);
