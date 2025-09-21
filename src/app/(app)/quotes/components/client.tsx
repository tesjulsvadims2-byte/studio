
"use client";

import { useState, useMemo, useCallback, useEffect } from 'react';
import { DataTable } from "@/components/shared/data-table";
import { Button } from '@/components/ui/button';
import { GenerateQuoteDialog } from './generate-quote-dialog';
import { CreateQuoteDialog } from './create-quote-dialog';
import { PlusCircle, Wand2 } from 'lucide-react';
import type { Customer, Quote, Project, QuoteItem } from "@/lib/types";
import { getColumns } from "./columns";
import { addDoc, collection, doc, updateDoc, setDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/shared/page-header';
import { getFunctions, httpsCallable } from "firebase/functions";
import { QuoteDetailsDialog } from './quote-details-dialog';
import { GenerateInvoiceDialog } from '@/app/(app)/calculator-2/components/generate-invoice-dialog';

interface QuoteClientProps {
  data: Quote[];
}

const statusTextMap: Record<Quote['status'], string> = {
    'Draft': 'Черновик',
    'Sent': 'Отправлено',
    'Accepted': 'Принято',
    'Rejected': 'Отклонено',
    'Pending': 'В ожидании'
}

export const QuoteClient: React.FC<QuoteClientProps> = ({ data }) => {
    const [quotes, setQuotes] = useState<Quote[]>(data);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isGenerateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
    const [isDetailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [isInvoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
    const [quoteItemsForInvoice, setQuoteItemsForInvoice] = useState<QuoteItem[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        const fetchCustomers = async () => {
            const customerSnapshot = await getDocs(collection(db, 'customers'));
            setCustomers(customerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer)));
        };
        fetchCustomers();
    }, []);

    const handleViewDetails = (quote: Quote) => {
        setSelectedQuote(quote);
        setDetailsDialogOpen(true);
    };
    
    const handleGenerateInvoiceFromQuote = (quote: Quote) => {
        const itemsForInvoice: QuoteItem[] = (quote.items || []).map((item, index) => ({
            id: `item-${quote.id}-${index}`,
            description: { Apraksts: item.description },
            quantity: item.quantity,
            unitPrice: item.price,
            totalPrice: item.total || (item.price * item.quantity),
            width: item.details?.width || 0,
            height: item.details?.height || 0,
            image: item.details?.openingType ? (openingTypes.find(o => o.id === item.details.openingType)?.imageUrl || '') : (item.details?.division ? divisionTypes.find(d => d.id === item.details.division)?.imageUrl : 'https://picsum.photos/seed/placeholder/200/300'),
            sashDimensions: item.details?.sashDimensions || {},
            fullSelections: item.details || {},
            divisionConfig: item.details?.divisionConfig || null,
            priceBreakdown: item.priceBreakdown || [],
        }));
        
        setQuoteItemsForInvoice(itemsForInvoice);
        setSelectedQuote(quote);
        setDetailsDialogOpen(false); // Close details dialog
        setInvoiceDialogOpen(true); // Open invoice dialog
    };


    const handlePdfGeneration = async (quote: Quote) => {
        toast({ title: "Генерация PDF...", description: "Пожалуйста, подождите, пока создается ваш счет." });
        try {
            const functions = getFunctions();
            const generateInvoice = httpsCallable(functions, 'generateInvoice');
            
            const calculationPayload = {
                items: quote.items.map(item => ({
                    description: item.description,
                    quantity: item.quantity,
                    price: item.price || 0,
                })),
                totalWithVat: quote.amount,
                subtotal: quote.amount / 1.21, // Assuming 21% VAT
                vat: quote.amount - (quote.amount / 1.21),
                vatPercent: 21,
                currency: 'EUR',
            };

            const result: any = await generateInvoice({
                calculation: calculationPayload,
                customerName: quote.customerName,
                customerEmail: 'N/A',
            });

            if (result.data.invoiceUrl) {
                window.open(result.data.invoiceUrl, '_blank');
                toast({ title: "PDF сгенерирован!", description: `Счет ${result.data.invoiceId} готов.` });
            } else {
                throw new Error("URL для PDF не был возвращен.");
            }

        } catch (error) {
            console.error("Ошибка генерации PDF:", error);
            toast({
                variant: "destructive",
                title: "Ошибка генерации PDF",
                description: "Не удалось создать PDF-файл. Пожалуйста, попробуйте еще раз.",
            });
        }
    };

    const handleAddQuote = async (newQuoteData: Omit<Quote, 'id' | 'status' | 'createdAt'>) => {
        const newQuote: Omit<Quote, 'id'> = {
            ...newQuoteData,
            status: 'Draft',
            createdAt: new Date().toISOString(),
        };

        try {
            const docRef = await addDoc(collection(db, "quotes"), newQuote);
            setQuotes(prevQuotes => [...prevQuotes, { ...newQuote, id: docRef.id }]);
            toast({
                title: "Предложение создано",
                description: `Предложение было успешно создано.`,
            });
        } catch (error) {
            console.error("Ошибка создания предложения:", error);
            toast({
                variant: "destructive",
                title: "Ошибка",
                description: "Не удалось создать предложение. Пожалуйста, попробуйте еще раз.",
            });
        }
    };
    
    const handleStatusUpdate = useCallback(async (quoteId: string, newStatus: Quote['status']) => {
        const quoteRef = doc(db, "quotes", quoteId);
        try {
            await updateDoc(quoteRef, { status: newStatus });
            const updatedQuotes = quotes.map(q => 
                q.id === quoteId ? { ...q, status: newStatus } : q
            );
            setQuotes(updatedQuotes);

            if (newStatus === 'Accepted') {
                const quote = updatedQuotes.find(q => q.id === quoteId);
                if (quote) {
                    const projectData: Omit<Project, 'id'> = {
                        name: `${quote.customerName} - Проект установки`,
                        customerId: String(typeof quote.customerId === 'string' ? quote.customerId : quote.customerId.id),
                        customerName: quote.customerName,
                        assignedTeamId: 'TBD',
                        assignedTeamName: 'Будет решено позже',
                        status: 'Not Started',
                        startDate: new Date().toISOString().split('T')[0],
                        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        quoteAmount: quote.amount,
                    };
                    addDoc(collection(db, "projects"), projectData).then(() => {
                        toast({
                            title: "Проект создан!",
                            description: `Новый проект был автоматически создан из предложения ${quoteId}.`,
                            duration: 5000
                        });
                    });
                }
            }

            toast({
                title: "Статус обновлен",
                description: `Статус предложения ${quoteId} изменен на ${statusTextMap[newStatus]}.`,
            });

        } catch (error) {
            console.error("Не удалось обновить статус:", error);
            toast({
                variant: "destructive",
                title: "Ошибка обновления",
                description: "Не удалось обновить статус предложения.",
            });
        }
    }, [quotes, toast]);


    const columns = useMemo(() => getColumns({ 
        onStatusUpdate: handleStatusUpdate, 
        onViewDetails: handleViewDetails, 
        onPdfGenerate: handlePdfGeneration 
    }), [handleStatusUpdate]);

    const selectedCustomerForInvoice = selectedQuote ? customers.find(c => c.id === (typeof selectedQuote.customerId === 'string' ? selectedQuote.customerId : selectedQuote.customerId.id)) : null;

  return (
    <div className="space-y-6">
    <GenerateQuoteDialog open={isGenerateDialogOpen} onOpenChange={setGenerateDialogOpen} />
    <CreateQuoteDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
        onQuoteAdded={handleAddQuote}
    />
    {selectedQuote && <QuoteDetailsDialog open={isDetailsDialogOpen} onOpenChange={setDetailsDialogOpen} quote={selectedQuote} onGenerateInvoice={handleGenerateInvoiceFromQuote} />}
    
    {isInvoiceDialogOpen && selectedCustomerForInvoice && (
         <GenerateInvoiceDialog
            open={isInvoiceDialogOpen}
            onOpenChange={setInvoiceDialogOpen}
            quoteItems={quoteItemsForInvoice}
            customer={selectedCustomerForInvoice}
            initialDiscount={0}
         />
    )}

     <PageHeader title="Предложения" description="Создавайте и управляйте предложениями для ваших клиентов.">
        <div className="flex justify-end gap-2">
            <Button onClick={() => setCreateDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Создать предложение
            </Button>
            <Button variant="secondary" onClick={() => setGenerateDialogOpen(true)}>
                <Wand2 className="mr-2 h-4 w-4" />
                Создать с AI
            </Button>
        </div>
    </PageHeader>
    <DataTable 
      columns={columns} 
      data={quotes} 
      title="Предложения"
      searchKey="customerName"
      placeholder="Поиск по имени клиента..."
    />
    </div>
  )
};
