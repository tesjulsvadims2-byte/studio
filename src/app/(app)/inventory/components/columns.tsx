
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { InventoryItem } from "../page";

export const getColumns = (): ColumnDef<InventoryItem>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Preces Nosaukums
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "stockQty",
    header: "Pašreizējais Krājums",
    cell: ({ row }) => <div className="text-center">{row.getValue("stockQty")}</div>,
  },
   {
    accessorKey: "minStock",
    header: "Minimālais Krājums",
    cell: ({ row }) => <div className="text-center">{row.getValue("minStock")}</div>,
  },
  {
    accessorKey: "status",
    header: "Statuss",
    cell: ({ row }) => {
      const item = row.original;
      const status =
        item.stockQty <= 0
          ? "Out of Stock"
          : item.stockQty < item.minStock
          ? "Low Stock"
          : "In Stock";

      return (
        <Badge
          className={
            status === "In Stock"
              ? "bg-green-100 text-green-700"
              : status === "Low Stock"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-red-100 text-red-700"
          }
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Atvērt izvēlni</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem>Rediģēt krājumu</DropdownMenuItem>
          <DropdownMenuItem>Skatīt vēsturi</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
