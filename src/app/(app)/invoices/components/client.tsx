
"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Quote } from "@/lib/types";
import { getColumns } from "./columns";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { getFunctions, httpsCallable } from "firebase/functions";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileWarning, Banknote } from 'lucide-react';


interface InvoicesClientProps {
  data: Quote[];
}

export const InvoicesClient: React.FC<InvoicesClientProps> = ({ data }) => {
    const [invoices, setInvoices] = useState<Quote[]>(data);
    const { toast } = useToast();

    const handleStatusUpdate = async (quoteId: string, isPaid: boolean) => {
        const invoiceRef = doc(db, "quotes", quoteId);
        try {
            await updateDoc(invoiceRef, { paid: isPaid, paidAt: isPaid ? new Date().toISOString() : null });
            setInvoices(prev => prev.map(inv => inv.id === quoteId ? { ...inv, paid: isPaid, paidAt: isPaid ? new Date().toISOString() : undefined } : inv));
            toast({
                title: "Статус счета обновлен",
                description: `Счет ${quoteId} был отмечен как ${isPaid ? 'оплаченный' : 'неоплаченный'}.`,
            });
        } catch (error) {
            console.error("Ошибка обновления статуса:", error);
            toast({
                variant: "destructive",
                title: "Ошибка",
                description: "Не удалось обновить статус счета.",
            });
        }
    };
    
    const handlePdfGeneration = async (invoice: Quote) => {
        toast({ title: "Генерация PDF...", description: "Пожалуйста, подождите, пока создается ваш счет." });
        try {
            const functions = getFunctions();
            const generateInvoice = httpsCallable(functions, 'generateInvoice');
            const result: any = await generateInvoice({
                calculation: { // Adapt quote data to calculation structure
                    items: invoice.items,
                    totalWithVat: invoice.amount,
                    // These may need to be calculated or fetched if not on the quote
                    subtotal: invoice.amount / 1.21,
                    vat: invoice.amount - (invoice.amount / 1.21),
                    vatPercent: 21,
                    currency: 'EUR',
                    profile: { name: "Custom Quote" },
                    width: 'N/A',
                    height: 'N/A',
                    accessoriesBreakdown: invoice.items.map(i => ({...i, line: i.price * i.quantity, unit: 'gab'}))
                },
                customerName: invoice.customerName,
                customerEmail: 'N/A', // Assuming email is not on quote, fetch if needed
            });
            window.open(result.data.invoiceUrl, '_blank');
        } catch (error) {
            console.error("Ошибка генерации PDF:", error);
            toast({
                variant: "destructive",
                title: "Ошибка генерации PDF",
                description: "Не удалось создать PDF-файл. Пожалуйста, попробуйте еще раз.",
            });
        }
    };

    const columns = useMemo(() => getColumns({ onStatusUpdate: handleStatusUpdate, onPdfGeneration: handlePdfGeneration }), []);

    const unpaidInvoices = invoices.filter(invoice => !invoice.paid);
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

            <DataTable columns={columns} data={invoices} title="Счета" searchKey="customerName" placeholder="Поиск по имени клиента..." />
        </div>
    );
};
