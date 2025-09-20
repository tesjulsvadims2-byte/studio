
"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Customer } from "@/lib/types";
import { SentimentAnalysisDialog } from "./sentiment-analysis-dialog";
import Link from "next/link";
import { EditCustomerDialog } from "./edit-customer-dialog";

type CustomerColumnsProps = {
  onCustomerUpdated: (customer: Customer) => void;
};

export const getColumns = ({ onCustomerUpdated }: CustomerColumnsProps): ColumnDef<Customer>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Клиент
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const customer = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="bg-primary/10">
            <AvatarImage src={`https://picsum.photos/seed/${customer.avatar}/40/40`} />
            <AvatarFallback className="bg-transparent text-primary font-semibold">{customer.name ? customer.name.charAt(0) : 'C'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{customer.name || 'N/A'}</span>
            <span className="text-sm text-muted-foreground">{customer.email || 'No email'}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "id",
    header: "ID Клиента",
  },
  {
    accessorKey: "address",
    header: "Адрес",
  },
  {
    accessorKey: "type",
    header: "Тип",
    cell: ({ row }) => <Badge variant="outline">{row.getValue("type") === 'Residential' ? 'Частное лицо' : 'Бизнес'}</Badge>,
  },
  {
    accessorKey: "status",
    header: "Статус",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      const variant =
        status === "Active"
          ? "default"
          : status === "Lead"
          ? "secondary"
          : "destructive";
      const statusText = status === "Active" ? "Активный" : status === "Lead" ? "Лид" : "Закрыт";
      return <Badge variant={variant === 'destructive' ? 'destructive' : variant === 'secondary' ? 'secondary' : 'default'} className={
          status === "Active" ? "bg-green-100 text-green-700" :
          status === "Lead" ? "bg-yellow-100 text-yellow-700" :
          "bg-red-100 text-red-700"
      }>{statusText}</Badge>;
    },
  },
  {
    accessorKey: "interactionHistory",
    header: "Последний контакт",
    cell: ({ row }) => {
        const lastInteraction = row.original.interactionHistory[0];
        if (!lastInteraction) return 'N/A';
        return new Date(lastInteraction.date).toLocaleDateString('ru-RU');
    }
  },
  {
    accessorKey: "revenue",
    header: () => <div className="text-left">Общий доход</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("revenue"));
      const formatted = new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "EUR",
      }).format(amount);

      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const customer = row.original;
      const [isSentimentDialogOpen, setSentimentDialogOpen] = useState(false);
      const [isEditDialogOpen, setEditDialogOpen] = useState(false);

      return (
        <>
        <SentimentAnalysisDialog open={isSentimentDialogOpen} onOpenChange={setSentimentDialogOpen} customer={customer} />
        <EditCustomerDialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen} customer={customer} onCustomerUpdated={onCustomerUpdated} />
        <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
                <Link href={`/customers/${customer.id}`}>Просмотр</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setEditDialogOpen(true)}>Изменить</Button>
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
                onClick={() => navigator.clipboard.writeText(customer.id)}
                >
                Копировать ID клиента
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setSentimentDialogOpen(true)}>Анализ тональности</DropdownMenuItem>
                <DropdownMenuItem asChild><Link href={`/customers/${customer.id}`}>Просмотр клиента</Link></DropdownMenuItem>
                <DropdownMenuItem>История платежей</DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
        </>
      );
    },
  },
];
