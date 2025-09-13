
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Profile, GlassPackage, Accessory } from "../types";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
  }).format(amount);

// Columns for Profiles
export const getProfileColumns = (): ColumnDef<Profile>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Название <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "basePricePerM2",
    header: "Базовая цена (€/м²)",
    cell: ({ row }) => formatCurrency(row.getValue("basePricePerM2")),
  },
  {
    accessorKey: "uw",
    header: "Uw (W/m²K)",
  },
  {
    accessorKey: "description",
    header: "Описание",
    cell: ({ row }) => <p className="text-sm text-muted-foreground w-64 truncate">{row.getValue("description")}</p>
  },
];

// Columns for GlassPackages
export const getGlassPackageColumns = (): ColumnDef<GlassPackage>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Название <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
   {
    accessorKey: "profileName",
    header: "Профиль",
    cell: ({ row }) => <p className="text-sm text-muted-foreground">{row.original.profileName}</p>
  },
  {
    accessorKey: "extraPricePerM2",
    header: "Доп. цена (€/м²)",
    cell: ({ row }) => formatCurrency(row.getValue("extraPricePerM2")),
  },
   {
    accessorKey: "ug",
    header: "Ug (W/m²K)",
  },
];

// Columns for Accessories
export const getAccessoryColumns = (): ColumnDef<Accessory>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Название <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "pricePerUnit",
    header: "Цена за единицу",
    cell: ({ row }) => formatCurrency(row.getValue("pricePerUnit")),
  },
  {
    accessorKey: "unit",
    header: "Ед. изм.",
  },
  {
    accessorKey: "notes",
    header: "Примечания",
    cell: ({ row }) => <p className="text-sm text-muted-foreground">{row.getValue("notes")}</p>
  },
];
