
"use client"

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Eye, FileDown, FileCheck } from "lucide-react"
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
  onViewDetails: (quote: Quote) => void;
  onPdfGenerate: (quote: Quote) => void;
};

const statusTextMap: Record<Quote['status'], string> = {
    'Draft': 'Черновик',
    'Sent': 'Отправлено',
    'Accepted': 'Принято',
    'Rejected': 'Отклонено',
    'Pending': 'В ожидании'
}

export const getColumns = ({ onStatusUpdate, onViewDetails, onPdfGenerate }: QuoteColumnsProps): ColumnDef<Quote>[] => [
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
            const [currentStatus, setCurrentStatus] = useState(quote.status);
            
            return (
                <div className="flex items-center gap-2">
                    <Select 
                        value={currentStatus}
                        onValueChange={(newStatus: Quote['status']) => {
                            setCurrentStatus(newStatus);
                            onStatusUpdate(quote.id, newStatus);
                        }}
                    >
                        <SelectTrigger className="w-32 border-none focus:ring-0 !bg-transparent p-0">
                            <SelectValue>
                                <Badge variant={
                                    currentStatus === "Accepted" ? "default" :
                                    currentStatus === "Sent" ? "secondary" :
                                    currentStatus === "Rejected" ? "destructive" : "outline"
                                } className={
                                    currentStatus === "Accepted" ? "bg-green-500/20 text-green-700 border-green-500/20" :
                                    currentStatus === "Sent" ? "bg-blue-500/20 text-blue-700 border-blue-500/20" : ""
                                }>
                                    {statusTextMap[currentStatus]}
                                </Badge>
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
                    {quote.invoiceId && <FileCheck className="h-4 w-4 text-green-600" title="Счет создан"/>}
                </div>
            );
        }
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
                <DropdownMenuItem onClick={() => onViewDetails(quote)}>
                    <Eye className="mr-2 h-4 w-4"/>
                    Просмотр деталей
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPdfGenerate(quote)}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Экспорт в PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
]
