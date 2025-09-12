
"use client"

import { useState } from "react";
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
import type { Quote, Project } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { doc, updateDoc, addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

type QuoteColumnsProps = {
  onQuoteStatusChange: (quoteId: string, newStatus: Quote['status']) => void;
};

const statusTextMap: Record<Quote['status'], string> = {
    'Draft': 'Черновик',
    'Sent': 'Отправлено',
    'Accepted': 'Принято',
    'Rejected': 'Отклонено',
    'Pending': 'В ожидании'
}

export const getColumns = ({ onQuoteStatusChange }: QuoteColumnsProps): ColumnDef<Quote>[] => [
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
          const { toast } = useToast();

          const handleStatusChange = async (newStatus: Quote['status']) => {
            const quoteRef = doc(db, "quotes", quote.id);
            try {
              await updateDoc(quoteRef, { status: newStatus });
              onQuoteStatusChange(quote.id, newStatus);
              toast({
                title: "Статус обновлен",
                description: `Статус предложения ${quote.id} изменен на ${statusTextMap[newStatus]}.`,
              });

              if (newStatus === 'Accepted') {
                // Automatically create a project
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
                    description: `Новый проект был автоматически создан из предложения ${quote.id}.`,
                    duration: 5000
                 });
              }

            } catch (error) {
              console.error("Не удалось обновить статус:", error);
              toast({
                variant: "destructive",
                title: "Ошибка обновления",
                description: "Не удалось обновить статус предложения.",
              });
            }
          };

          return (
            <Select onValueChange={handleStatusChange} defaultValue={quote.status}>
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
