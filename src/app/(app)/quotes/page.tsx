
import { db } from "@/lib/firebase";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { QuoteClient } from "./components/client";

async function getQuotes(): Promise<Quote[]> {
    const quotesCollection = collection(db, "quotes");
    const quoteSnapshot = await getDocs(quotesCollection);
    const quotesList = quoteSnapshot.docs.map(doc => {
        const data = doc.data();
        // Convert Firestore Timestamps to serializable strings
        const createdAt = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toISOString() 
            : data.createdAt;

        return { 
            id: doc.id, 
            ...data,
            createdAt,
        } as Quote;
    });
    return quotesList;
}

export default async function QuotesPage() {
  const data = await getQuotes();

  return (
    <QuoteClient data={data} />
  );
}
