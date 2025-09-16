
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Profile, GlassPackage, Accessory } from "../types";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
  }).format(amount);

interface ColumnProps<T> {
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onToggleActive: (item: T, isActive: boolean) => void;
  isAdmin: boolean;
}

// Columns for Profiles
export const getProfileColumns = ({ onEdit, onDelete, onToggleActive, isAdmin }: ColumnProps<Profile>): ColumnDef<Profile>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "imageUrl",
    header: "Attēls",
    cell: ({ row }) => (
      row.original.imageUrl ? 
      <img src={row.original.imageUrl} alt={row.original.name} className="h-10 w-10 object-cover" /> :
      <div className="h-10 w-10 bg-gray-200" />
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "description",
    header: "Apraksts",
  },
  {
    accessorKey: "basePricePerM2",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.getValue("basePricePerM2")),
  },
  {
    accessorKey: "uw",
    header: "Uw (W/m²K)",
  },
  {
    accessorKey: "depth",
    header: "Iebūves dziļums",
  },
  {
    accessorKey: "chambers",
    header: "Kameru skaits",
  },
    {
    accessorKey: "seals",
    header: "Blīvējumu skaits",
  },
  {
    accessorKey: "fittings",
    header: "Furnitūra",
  },
  {
    accessorKey: "active",
    header: "Aktīvs",
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

// Columns for GlassPackages
export const getGlassPackageColumns = ({ onEdit, onDelete, isAdmin }: ColumnProps<GlassPackage>): ColumnDef<GlassPackage>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
   {
    accessorKey: "profileName",
    header: "Profils",
    cell: ({ row }) => <p className="text-sm text-muted-foreground">{row.original.profileName}</p>
  },
  {
    accessorKey: "extraPricePerM2",
    header: "Papildu cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.getValue("extraPricePerM2")),
  },
   {
    accessorKey: "ug",
    header: "Ug (W/m²K)",
  },
   {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

// Columns for Accessories
export const getAccessoryColumns = ({ onEdit, onDelete, onToggleActive, isAdmin }: ColumnProps<Accessory>): ColumnDef<Accessory>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "pricePerUnit",
    header: "Cena par vienību",
    cell: ({ row }) => formatCurrency(row.getValue("pricePerUnit")),
  },
  {
    accessorKey: "unit",
    header: "Mērvienība",
  },
    {
    accessorKey: "active",
    header: "Aktīvs",
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

    