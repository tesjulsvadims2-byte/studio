
"use client";

import { useState, useMemo, useCallback } from 'react';
import { DataTable } from "@/components/shared/data-table";
import { Button } from '@/components/ui/button';
import { GenerateQuoteDialog } from './generate-quote-dialog';
import { CreateQuoteDialog } from './create-quote-dialog';
import { PlusCircle, Wand2 } from 'lucide-react';
import type { Quote, Project } from "@/lib/types";
import { getColumns } from "./columns";
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/shared/page-header';
import { getFunctions, httpsCallable } from "firebase/functions";
import { QuoteDetailsDialog } from './quote-details-dialog';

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
    const [isGenerateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
    const [isDetailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
    const { toast } = useToast();

    const handleViewDetails = (quote: Quote) => {
        setSelectedQuote(quote);
        setDetailsDialogOpen(true);
    };

    const handlePdfGeneration = async (quote: Quote) => {
        toast({ title: "Генерация PDF...", description: "Пожалуйста, подождите, пока создается ваш счет." });
        try {
            const functions = getFunctions();
            const generateInvoice = httpsCallable(functions, 'generateInvoice');
            
            // The cloud function expects a specific structure.
            // We adapt our quote data to match it.
            const calculationPayload = {
                items: quote.items.map(item => ({...item, line: item.price * item.quantity, unit: 'gab' })),
                totalWithVat: quote.amount,
                subtotal: quote.amount / 1.21, // Assuming 21% VAT
                vat: quote.amount - (quote.amount / 1.21),
                vatPercent: 21,
                currency: 'EUR',
                profile: { name: "Ручное предложение" }, // Placeholder for manual quotes
                width: 'N/A',
                height: 'N/A',
            };

            const result: any = await generateInvoice({
                calculation: calculationPayload,
                customerName: quote.customerName,
                customerEmail: 'N/A', // In a real app, you might fetch this from the customer record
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
          setQuotes(prev => {
              const updatedQuotes = prev.map(q => 
                  q.id === quoteId ? { ...q, status: newStatus } : q
              );
              
              if (newStatus === 'Accepted') {
                  const quote = updatedQuotes.find(q => q.id === quoteId);
                  if (quote) {
                      const projectData: Omit<Project, 'id'> = {
                          name: `${quote.customerName} - Проект установки`,
                          customerId: String(quote.customerId), // Ensure customerId is a string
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
              return updatedQuotes;
          });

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
    }, [toast]);


    const columns = useMemo(() => getColumns({ onStatusUpdate: handleStatusUpdate, onViewDetails: handleViewDetails, onPdfGenerate: handlePdfGeneration }), [handleStatusUpdate]);


  return (
    <div className="space-y-6">
    <GenerateQuoteDialog open={isGenerateDialogOpen} onOpenChange={setGenerateDialogOpen} />
    <CreateQuoteDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
        onQuoteAdded={handleAddQuote}
    />
    {selectedQuote && <QuoteDetailsDialog open={isDetailsDialogOpen} onOpenChange={setDetailsDialogOpen} quote={selectedQuote} />}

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
