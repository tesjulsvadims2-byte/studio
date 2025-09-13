
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import type { Quote } from "@/lib/types";
import { PageHeader } from "@/components/shared/page-header";
import { InvoicesClient } from "./components/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileWarning, Banknote } from 'lucide-react';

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

  const unpaidInvoices = data.filter(invoice => !invoice.paid);
  const totalUnpaidAmount = unpaidInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Счета" description="Отслеживайте и управляйте счетами, сгенерированными из принятых предложений." />
      
       <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Неоплаченные счета</CardTitle>
                    <FileWarning className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{unpaidInvoices.length}</div>
                    <p className="text-xs text-muted-foreground">ожидают оплаты</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Общая неоплаченная сумма</CardTitle>
                    <Banknote className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                         {new Intl.NumberFormat("ru-RU", { style: "currency", currency: "EUR" }).format(totalUnpaidAmount)}
                    </div>
                    <p className="text-xs text-muted-foreground">по всем неоплаченным счетам</p>
                </CardContent>
            </Card>
        </div>

      <InvoicesClient data={data} />
    </div>
  );
}
