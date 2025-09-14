
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Briefcase, 
  FileText, 
  LayoutDashboard, 
  Users, 
  Plus, 
  Upload, 
  UsersRound, 
  Package, 
  FileCheck,
  PackageSearch,
  Calculator,
  Settings
} from "lucide-react";
import { 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarGroup, 
  SidebarGroupLabel,
  SidebarFooter
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "../ui/button";

const menuItems = [
  { href: "/dashboard", label: "Панель", icon: LayoutDashboard },
  { href: "/customers", label: "Клиенты", icon: Users },
  { href: "/quotes", label: "Предложения", icon: FileText },
  { href: "/projects", label: "Проекты", icon: Briefcase },
  { href: "/kalkulators", label: "Ātrais Kalkulators", icon: Calculator },
  { href: "/team", label: "Команды", icon: UsersRound },
  { href: "/inventory", label: "Склад", icon: Package, disabled: false },
  { href: "/invoices", label: "Счета", icon: FileCheck, disabled: false },
];

const adminItems = [
  { href: "/product-catalog", label: "Каталог товаров", icon: PackageSearch },
  { href: "/calculator-settings", label: "Kalkulatora Iestatījumi", icon: Settings },
]

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-lg">
                M
            </div>
            <div className="group-data-[collapsible=icon]:hidden">
                <p className="font-semibold text-xl">montaz.lv</p>
            </div>
        </Link>
      </SidebarHeader>

      <SidebarGroup className="flex-1 overflow-y-auto">
        <SidebarGroupLabel>ГЛАВНОЕ МЕНЮ</SidebarGroupLabel>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                disabled={item.disabled}
                isActive={item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)}
                tooltip={{ children: item.label, side: "right", align: "center" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                  {item.disabled && <span className="ml-auto text-xs text-muted-foreground">(Drīzumā)</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
            <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={{ children: "Создать предложение", side: "right", align: "center" }}>
                  <Link href="/quotes">
                    <Plus />
                    <span>Создать предложение</span>
                    <span className="ml-auto bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded">Вручную</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={{ children: "Загрузить предложение", side: "right", align: "center" }}>
                  <Link href="/quotes/upload">
                    <Upload />
                    <span>Загрузить предложение</span>
                    <span className="ml-auto bg-purple-100 text-purple-600 text-xs px-2 py-0.5 rounded">AI</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        
        <SidebarGroupLabel className="mt-4">АДМИНИСТРАЦИЯ</SidebarGroupLabel>
        <SidebarMenu>
            {adminItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)}
                    tooltip={{ children: item.label, side: "right", align: "center" }}
                >
                    <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>

      </SidebarGroup>

      <SidebarFooter>
        <div className="flex items-center gap-3 p-2">
            <Avatar className="h-9 w-9">
                <AvatarFallback>AU</AvatarFallback>
            </Avatar>
            <div className="group-data-[collapsible=icon]:hidden">
                <p className="font-medium text-sm">Администратор</p>
                <p className="text-xs text-muted-foreground">Операции в Латвии</p>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto group-data-[collapsible=icon]:hidden">
                <Users />
            </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
