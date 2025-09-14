
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { InvoicesClient } from "./components/client";

async function getInvoices(): Promise<Quote[]> {
    const quotesCollection = collection(db, "quotes");
    const q = query(
        quotesCollection, 
        where("status", "==", "Accepted"),
        orderBy("createdAt", "desc")
    );
    const quoteSnapshot = await getDocs(q);
    const invoicesList = quoteSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quote));
    return invoicesList;
}

export default async function InvoicesPage() {
  const data = await getInvoices();

  return (
    <InvoicesClient data={data} />
  );
}
