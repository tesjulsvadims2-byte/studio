
"use client"

import { X, Building, Home } from "lucide-react"
import { type Table } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  searchKey?: string
  placeholder?: string
  showTypeFilters?: boolean;
}

export function DataTableToolbar<TData>({
  table,
  searchKey = "name",
  placeholder = "Поиск...",
  showTypeFilters = true,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between mt-4">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder={placeholder}
          value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn(searchKey)?.setFilterValue(event.target.value)
          }
          className="h-9 w-full lg:w-1/3 bg-secondary border-none"
        />
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Сброс
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      {showTypeFilters && (
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="bg-foreground text-background">Все типы</Button>
          <Button variant="outline"><Home className="mr-2 h-4 w-4"/> Частные</Button>
          <Button variant="outline"><Building className="mr-2 h-4 w-4"/> Бизнес</Button>
        </div>
      )}
    </div>
  )
}
