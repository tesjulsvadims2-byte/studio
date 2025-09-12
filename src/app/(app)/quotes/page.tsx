import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { PageHeader } from "@/components/shared/page-header";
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
    <div>
      <PageHeader title="Предложения" description="Создавайте и управляйте предложениями для ваших клиентов." />
      <QuoteClient data={data} />
    </div>
  );
}
