
"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { TeamMember } from "@/lib/types"

const roleTextMap: Record<TeamMember['role'], string> = {
    'Admin': 'Админ',
    'Sales': 'Продажи',
    'Installer': 'Монтажник'
}


export const columns: ColumnDef<TeamMember>[] = [
    {
        accessorKey: "name",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Сотрудник
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          const member = row.original;
          const nameInitial = member.name.charAt(0);
          return (
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={`https://picsum.photos/seed/${member.avatar}/40/40`} />
                <AvatarFallback>{nameInitial}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium">{member.name}</span>
                <span className="text-sm text-muted-foreground">{member.email}</span>
              </div>
            </div>
          );
        },
    },
    {
        accessorKey: "role",
        header: "Роль",
        cell: ({ row }) => <Badge variant="secondary">{roleTextMap[row.getValue("role") as TeamMember['role']]}</Badge>,
    },
    {
        id: "actions",
        cell: ({ row }) => {
          const member = row.original;
     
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
                  onClick={() => navigator.clipboard.writeText(member.id)}
                >
                  Копировать ID сотрудника
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Редактировать роль</DropdownMenuItem>
                <DropdownMenuItem>Просмотр назначенных проектов</DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">Удалить из команды</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
    },
]
