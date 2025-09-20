
import { db } from "@/lib/firebase";
import { collection, getDocs, Timestamp, DocumentReference } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { QuoteClient } from "./components/client";

async function getQuotes(): Promise<Quote[]> {
    const quotesCollection = collection(db, "quotes");
    const quoteSnapshot = await getDocs(quotesCollection);
    
    const quotesList = quoteSnapshot.docs.map(doc => {
        const data = doc.data();

        // Ensure all complex Firestore types are converted to strings.
        const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toISOString() 
            : data.createdAt;

        // Convert DocumentReference to its ID string.
        const customerId = data.customerId instanceof DocumentReference
            ? data.customerId.id
            : data.customerId;

        // Build a clean, serializable object.
        const cleanQuote = {
            id: doc.id,
            ...data,
            createdAt,
            customerId,
        };

        // Use JSON.stringify and parse as a final safety net to remove any other non-serializable properties.
        return JSON.parse(JSON.stringify(cleanQuote));
    });

    return quotesList as Quote[];
}

export default async function QuotesPage() {
  const data = await getQuotes();

  return (
    <QuoteClient data={data} />
  );
}
