# Debugging Document: "Maximum call stack size exceeded" on Quotes Page

**To the Specialist:**

I am an AI assistant and have been unable to solve a persistent "Maximum call stack size exceeded" error for a user. The error occurs on the Quotes page (`/app/(app)/quotes`) whenever a user attempts to change the status of a quote using the dropdown menu in the data table. This indicates an infinite re-render loop that I have failed to correctly diagnose and fix.

## The Problem

1.  The user navigates to the "Предложения" (Quotes) page.
2.  The page displays a table of quotes, with each row having a status dropdown (e.g., "Draft", "Sent", "Accepted").
3.  When the user selects a new status from the dropdown, the application immediately crashes with a `RangeError: Maximum call stack size exceeded`.
4.  This happens consistently, pointing to an infinite loop caused by the state update triggering a re-render, which then triggers the state update again.

I have made several incorrect attempts to fix this by adjusting the dependency arrays of `useMemo` and `useCallback` hooks in the `QuoteClient` component, but the issue persists. My logic is flawed, and I have not been able to break the cycle.

The goal is to allow the user to change a quote's status from the dropdown. This action should update the status in the Firestore database and reflect the change in the UI without crashing the application.

Below are the complete and current contents of all relevant files for debugging this specific issue.

---

## File: `src/app/(app)/quotes/page.tsx` (Page Component)

```tsx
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
```

---

## File: `src/app/(app)/quotes/components/client.tsx` (The Component with the Loop)

```tsx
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
    
    const handleStatusUpdate = useCallback(async (quoteId: string, newStatus: Quote['status']) => {
        const quoteRef = doc(db, "quotes", quoteId);
        try {
          await updateDoc(quoteRef, { status: newStatus });
          setQuotes(prev => prev.map(q => q.id === quoteId ? {...q, status: newStatus} : q));

          toast({
            title: "Статус обновлен",
            description: `Статус предложения ${quoteId} изменен на ${statusTextMap[newStatus]}.`,
          });

          if (newStatus === 'Accepted') {
             const quote = quotes.find(q => q.id === quoteId);
             if (quote) {
                 const projectData: Omit<Project, 'id'> = {
                    name: `${quote.customerName} - Проект установки`,
                    customerId: quote.customerId,
                    customerName: quote.customerName,
                    assignedTeamId: 'TBD', // Placeholder
                    assignedTeamName: 'Будет решено позже', // Placeholder
                    status: 'Not Started',
                    startDate: new Date().toISOString().split('T')[0],
                    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0], // Default due date 30 days from now
                    quoteAmount: quote.amount,
                 };
                 await addDoc(collection(db, "projects"), projectData);
                 toast({
                    title: "Проект создан!",
                    description: `Новый проект был автоматически создан из предложения ${quoteId}.`,
                    duration: 5000
                 });
            }
          }
        } catch (error) {
          console.error("Не удалось обновить статус:", error);
          toast({
            variant: "destructive",
            title: "Ошибка обновления",
            description: "Не удалось обновить статус предложения.",
          });
        }
    }, [toast]);


    const columns = useMemo(() => getColumns({ onStatusUpdate: handleStatusUpdate }), [handleStatusUpdate]);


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
```

---

## File: `src/app/(app)/quotes/components/columns.tsx` (Table Column Definitions)

```tsx
"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import type { Quote } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


type QuoteColumnsProps = {
  onStatusUpdate: (quoteId: string, newStatus: Quote['status']) => void;
};

const statusTextMap: Record<Quote['status'], string> = {
    'Draft': 'Черновик',
    'Sent': 'Отправлено',
    'Accepted': 'Принято',
    'Rejected': 'Отклонено',
    'Pending': 'В ожидании'
}

export const getColumns = ({ onStatusUpdate }: QuoteColumnsProps): ColumnDef<Quote>[] => [
    {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Выбрать все"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Выбрать строку"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "id",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                ID Предложения
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            );
          },
      },
      {
        accessorKey: "customerName",
        header: "Клиент",
      },
      {
        accessorKey: "status",
        header: "Статус",
        cell: function Cell({ row }) {
          const quote = row.original;
          
          return (
            <Select onValueChange={(newStatus: Quote['status']) => onStatusUpdate(quote.id, newStatus)} defaultValue={quote.status}>
              <SelectTrigger className="w-32 border-none focus:ring-0 !bg-transparent p-0">
                <SelectValue>
                  <Badge variant={
                      quote.status === "Accepted" ? "default" :
                      quote.status === "Sent" ? "secondary" :
                      quote.status === "Rejected" ? "destructive" : "outline"
                  } className={
                      quote.status === "Accepted" ? "bg-green-500/20 text-green-700 border-green-500/20" :
                      quote.status === "Sent" ? "bg-blue-500/20 text-blue-700 border-blue-500/20" : ""
                  }>{statusTextMap[quote.status]}</Badge>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Draft">Черновик</SelectItem>
                <SelectItem value="Sent">Отправлено</SelectItem>
                <SelectItem value="Accepted">Принято</SelectItem>
                <SelectItem value="Rejected">Отклонено</SelectItem>
                <SelectItem value="Pending">В ожидании</SelectItem>
              </SelectContent>
            </Select>
          );
        },
      },
      {
        accessorKey: "amount",
        header: () => <div className="text-right">Сумма</div>,
        cell: ({ row }) => {
          const amount = parseFloat(row.getValue("amount"));
          const formatted = new Intl.NumberFormat("ru-RU", {
            style: "currency",
            currency: "EUR",
          }).format(amount);
    
          return <div className="text-right font-medium">{formatted}</div>;
        },
      },
      {
        accessorKey: "createdAt",
        header: "Дата",
        cell: ({ row }) => {
            return new Date(row.getValue("createdAt")).toLocaleDateString()
        }
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const quote = row.original
     
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Открыть меню</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Действия</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => navigator.clipboard.writeText(quote.id)}
                >
                  Копировать ID предложения
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Просмотр деталей</DropdownMenuItem>
                <DropdownMenuItem>Экспорт в PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
]
```

---

## File: `src/lib/types.ts` (Relevant Type Definitions)

```typescript
export type Customer = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  type: 'Residential' | 'Business';
  status: 'Lead' | 'Active' | 'Closed';
  interactionHistory: {
    date: string;
    type: 'Email' | 'Call' | 'Meeting' | 'Other';
    notes: string;
  }[];
  revenue: number;
};

export type Quote = {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Pending';
  createdAt: string;
  items: {
    description: string;
    quantity: number;
    price: number;
  }[];
  paid?: boolean;
  paidAt?: string;
  invoiceUrl?: string;
};

export type Project = {
  id: string;
  name: string;
  customerId: string;
  customerName: string;
  assignedTeamId: string;
  assignedTeamName: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold';
  startDate: string;
  dueDate: string;
  quoteAmount?: number;
};
```
