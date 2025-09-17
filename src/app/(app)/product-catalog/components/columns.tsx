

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
import type { Profile, GlassPackage, Accessory, Color } from "../types";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
  }).format(amount);

interface ColumnProps<T> {
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onToggleActive?: (item: T, isActive: boolean) => void;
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
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-cover rounded-md" /> :
      <div className="h-10 w-10 bg-gray-200 rounded-md" />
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
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive!(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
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
    accessorKey: "imageUrl",
    header: "Attēls",
    cell: ({ row }) => (
      row.original.imageUrl ? 
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-contain rounded-md" /> :
      <div className="h-10 w-10 bg-gray-200 rounded-md" />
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
    accessorKey: "price",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.original.price),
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
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive!(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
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


// Columns for Colors
export const getColorColumns = ({ onEdit, onDelete, isAdmin }: ColumnProps<Color>): ColumnDef<Color>[] => [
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
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-cover rounded-md" /> :
      <div className="h-10 w-10 rounded-md" style={{ backgroundColor: row.original.colorCode }} />
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "price",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.getValue("price")),
  },
  {
    accessorKey: "applicability",
    header: "Pielietojums",
    cell: ({ row }) => {
        const applicability = row.original.applicability;
        let text: string;
        switch(applicability) {
            case 'Exterior': text = 'Ārpusei'; break;
            case 'Interior': text = 'Iekšpusei'; break;
            case 'Both': text = 'Abām pusēm'; break;
            default: text = 'Nenorādīts';
        }
        return <Badge variant="outline">{text}</Badge>;
    },
  },
  {
    accessorKey: "colorCode",
    header: "Krāsas kods",
    cell: ({ row }) => (
        <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full border" style={{ backgroundColor: row.original.colorCode }} />
            <span>{row.original.colorCode}</span>
        </div>
    )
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
    
