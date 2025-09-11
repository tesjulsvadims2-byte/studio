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
          Customer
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
            <AvatarFallback className="bg-transparent text-primary font-semibold">{customer.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{customer.name}</span>
            <span className="text-sm text-muted-foreground">{customer.email}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => <Badge variant="outline">{row.getValue("type")}</Badge>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      const variant =
        status === "Active"
          ? "default"
          : status === "Lead"
          ? "secondary"
          : "destructive";
      return <Badge variant={variant === 'destructive' ? 'destructive' : variant === 'secondary' ? 'secondary' : 'default'} className={
          status === "Active" ? "bg-green-100 text-green-700" :
          status === "Lead" ? "bg-yellow-100 text-yellow-700" :
          "bg-red-100 text-red-700"
      }>{status}</Badge>;
    },
  },
  {
    accessorKey: "interactionHistory",
    header: "Last Contact",
    cell: ({ row }) => {
        const lastInteraction = row.original.interactionHistory[0];
        if (!lastInteraction) return 'N/A';
        return new Date(lastInteraction.date).toLocaleDateString('lv-LV');
    }
  },
  {
    accessorKey: "revenue",
    header: () => <div className="text-left">Total Revenue</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("revenue"));
      const formatted = new Intl.NumberFormat("de-DE", {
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
                <Link href={`/customers/${customer.id}`}>View</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setEditDialogOpen(true)}>Edit</Button>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(customer.id)}
                >
                Copy customer ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setSentimentDialogOpen(true)}>Analyze Sentiment</DropdownMenuItem>
                <DropdownMenuItem asChild><Link href={`/customers/${customer.id}`}>View customer</Link></DropdownMenuItem>
                <DropdownMenuItem>View payment history</DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
        </>
      );
    },
  },
];
