
"use client";

import { useState, useMemo, useCallback } from 'react';
import { DataTable } from "@/components/shared/data-table";
import { Button } from '@/components/ui/button';
import { GenerateQuoteDialog } from './generate-quote-dialog';
import { CreateQuoteDialog } from './create-quote-dialog';
import { PlusCircle, Wand2 } from 'lucide-react';
import type { Quote } from "@/lib/types";
import { getColumns } from "./columns";
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/shared/page-header';

interface QuoteClientProps {
  data: Quote[];
}

export const QuoteClient: React.FC<QuoteClientProps> = ({ data }) => {
    const [quotes, setQuotes] = useState<Quote[]>(data);
    const [isGenerateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
    const { toast } = useToast();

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

    const handleQuoteStatusChange = useCallback((quoteId: string, newStatus: Quote['status']) => {
        setQuotes(prevQuotes =>
            prevQuotes.map(quote =>
                quote.id === quoteId ? { ...quote, status: newStatus } : quote
            )
        );
    }, []);

    const columns = useMemo(() => getColumns({ onQuoteStatusChange: handleQuoteStatusChange }), [handleQuoteStatusChange]);


  return (
    <div className="space-y-6">
    <GenerateQuoteDialog open={isGenerateDialogOpen} onOpenChange={setGenerateDialogOpen} />
    <CreateQuoteDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
        onQuoteAdded={handleAddQuote}
    />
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
