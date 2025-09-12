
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
import type { Project } from "@/lib/types"
import { ProjectDetailsDialog } from "./project-details-dialog";

const statusTextMap: Record<Project['status'], string> = {
    'Not Started': 'Не начат',
    'In Progress': 'В процессе',
    'Completed': 'Завершен',
    'On Hold': 'Приостановлен'
}

export const columns: ColumnDef<Project>[] = [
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
        accessorKey: "name",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Название проекта
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            );
        },
        cell: ({ row }) => {
            const project = row.original;
            return (
                <div className="flex flex-col">
                    <span className="font-medium">{project.name}</span>
                    <span className="text-sm text-muted-foreground">{project.customerName}</span>
                </div>
            )
        }
    },
    {
        accessorKey: "status",
        header: "Статус",
        cell: ({ row }) => {
            const status = row.getValue("status") as Project['status'];
            const variant =
              status === "Completed"
                ? "default"
                : status === "In Progress"
                ? "secondary"
                : status === "On Hold"
                ? "destructive"
                : "outline";
            return <Badge variant={variant === 'destructive' ? 'destructive' : variant === 'secondary' ? 'secondary' : 'default'} className={
                status === "Completed" ? "bg-green-500/20 text-green-700 border-green-500/20" : 
                status === "In Progress" ? "bg-blue-500/20 text-blue-700 border-blue-500/20" : ""
              }>{statusTextMap[status]}</Badge>;
        }
    },
    {
        accessorKey: "assignedTeamName",
        header: "Назначенная команда",
    },
    {
        accessorKey: "dueDate",
        header: "Срок выполнения",
        cell: ({ row }) => {
            return new Date(row.getValue("dueDate")).toLocaleDateString()
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
          const project = row.original
          const [isDetailsOpen, setDetailsOpen] = useState(false);
     
          return (
            <>
            <ProjectDetailsDialog open={isDetailsOpen} onOpenChange={setDetailsOpen} project={project} />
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
                  onClick={() => navigator.clipboard.writeText(project.id)}
                >
                  Копировать ID проекта
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setDetailsOpen(true)}>Просмотр деталей</DropdownMenuItem>
                <DropdownMenuItem>Обновить статус</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </>
          )
        },
    },
]
