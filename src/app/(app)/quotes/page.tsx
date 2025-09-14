
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { QuoteClient } from "./components/client";

async function getQuotes(): Promise<Quote[]> {
    const quotesCollection = collection(db, "quotes");
    const quoteSnapshot = await getDocs(quotesCollection);
    const quotesList = quoteSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quote));
    return quotesList;
}

export default async function QuotesPage() {
  const data = await getQuotes();

  return (
    <QuoteClient data={data} />
  );
}
