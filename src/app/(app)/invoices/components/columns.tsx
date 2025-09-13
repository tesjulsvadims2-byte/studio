
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, FileDown, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Quote } from "@/lib/types";

type InvoiceColumnsProps = {
  onStatusUpdate: (quoteId: string, isPaid: boolean) => void;
  onPdfGenerate: (quote: Quote) => void;
};

export const getColumns = ({ onStatusUpdate, onPdfGenerate }: InvoiceColumnsProps): ColumnDef<Quote>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all"/>),
        cell: ({ row }) => (<Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row"/>),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "id",
        header: ({ column }) => (<Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Счет # <ArrowUpDown className="ml-2 h-4 w-4" /></Button>),
    },
    {
        accessorKey: "customerName",
        header: "Клиент",
    },
    {
        accessorKey: "paid",
        header: "Статус",
        cell: ({ row }) => {
            const isPaid = row.getValue("paid");
            return isPaid ? 
                <Badge className="bg-green-100 text-green-700">Оплачено</Badge> : 
                <Badge variant="destructive" className="bg-yellow-100 text-yellow-700">Неоплачено</Badge>;
        },
    },
    {
        accessorKey: "amount",
        header: () => <div className="text-right">Сумма</div>,
        cell: ({ row }) => {
          const amount = parseFloat(row.getValue("amount"));
          const formatted = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "EUR" }).format(amount);
          return <div className="text-right font-medium">{formatted}</div>;
        },
    },
    {
        accessorKey: "createdAt",
        header: "Дата создания",
        cell: ({ row }) => new Date(row.getValue("createdAt")).toLocaleDateString(),
    },
    {
        accessorKey: "paidAt",
        header: "Дата оплаты",
        cell: ({ row }) => row.getValue("paidAt") ? new Date(row.getValue("paidAt") as string).toLocaleDateString() : 'N/A',
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const invoice = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><span className="sr-only">Открыть меню</span><MoreHorizontal className="h-4 w-4"/></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Действия</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => onPdfGenerate(invoice)}><FileDown className="mr-2 h-4 w-4"/>Скачать PDF</DropdownMenuItem>
                        <DropdownMenuSeparator/>
                        {invoice.paid ? (
                            <DropdownMenuItem onClick={() => onStatusUpdate(invoice.id, false)}><XCircle className="mr-2 h-4 w-4 text-red-500"/>Отметить как неоплаченный</DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem onClick={() => onStatusUpdate(invoice.id, true)}><CheckCircle className="mr-2 h-4 w-4 text-green-500"/>Отметить как оплаченный</DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];

