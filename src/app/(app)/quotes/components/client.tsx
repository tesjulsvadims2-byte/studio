"use client";

import { useState, useMemo } from 'react';
import { DataTable } from "@/components/shared/data-table";
import { Button } from '@/components/ui/button';
import { GenerateQuoteDialog } from './generate-quote-dialog';
import { CreateQuoteDialog } from './create-quote-dialog';
import { PlusCircle, Wand2 } from 'lucide-react';
import type { Quote } from "@/lib/types";
import { getColumns } from "./columns";
import { setDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

interface QuoteClientProps {
  data: Quote[];
}

export const QuoteClient: React.FC<QuoteClientProps> = ({ data }) => {
    const [quotes, setQuotes] = useState<Quote[]>(data);
    const [isGenerateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
    const { toast } = useToast();

    const handleAddQuote = async (newQuoteData: Omit<Quote, 'id' | 'status' | 'createdAt'>) => {
        const quoteId = `Q-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
        const newQuote: Quote = {
            ...newQuoteData,
            id: quoteId,
            status: 'Draft',
            createdAt: new Date().toISOString(),
        };

        try {
            await setDoc(doc(db, "quotes", quoteId), newQuote);
            setQuotes(prevQuotes => [...prevQuotes, newQuote]);
            toast({
                title: "Предложение создано",
                description: `Предложение ${quoteId} было успешно создано.`,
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

    const handleQuoteStatusChange = (quoteId: string, newStatus: Quote['status']) => {
        setQuotes(prevQuotes =>
            prevQuotes.map(quote =>
                quote.id === quoteId ? { ...quote, status: newStatus } : quote
            )
        );
    };

    const columns = useMemo(() => getColumns({ onQuoteStatusChange: handleQuoteStatusChange }), []);


  return (
    <>
    <GenerateQuoteDialog open={isGenerateDialogOpen} onOpenChange={setGenerateDialogOpen} />
    <CreateQuoteDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
        onQuoteAdded={handleAddQuote}
    />
    <div className="flex justify-end gap-2 mb-4">
        <Button onClick={() => setCreateDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Создать предложение
        </Button>
        <Button variant="secondary" onClick={() => setGenerateDialogOpen(true)}>
            <Wand2 className="mr-2 h-4 w-4" />
            Создать с AI
        </Button>
    </div>
    <DataTable 
      columns={columns} 
      data={quotes} 
      title="Предложения"
      searchKey="customerName"
      placeholder="Поиск по имени клиента..."
    />
    </>
  )
};
