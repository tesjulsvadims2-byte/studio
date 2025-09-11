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
  PackageSearch
} from "lucide-react";
import { 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarGroup, 
  SidebarGroupLabel,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarFooter
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "../ui/button";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/quotes", label: "Quotes", icon: FileText },
  { href: "/projects", label: "Projects", icon: Briefcase },
  { href: "/team", label: "Teams", icon: UsersRound },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/invoices", label: "Invoices", icon: FileCheck },
];

const adminItems = [
  { href: "/product-catalog", label: "Product Catalog", icon: PackageSearch }
]

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary-foreground rounded-sm"></div>
          </div>
          <div className="group-data-[collapsible=icon]:hidden">
            <p className="font-semibold text-lg">VC Windows</p>
            <p className="text-sm text-muted-foreground">Studio Pro</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarGroup className="flex-1 overflow-y-auto">
        <SidebarGroupLabel>MAIN MENU</SidebarGroupLabel>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href) && item.href !== '/'}
                tooltip={{ children: item.label, side: "right", align: "center" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
            <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={{ children: "Create Quote", side: "right", align: "center" }}>
                  <Link href="/quotes">
                    <Plus />
                    <span>Create Quote</span>
                    <span className="ml-auto bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded">Manual</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={{ children: "Upload Quote", side: "right", align: "center" }}>
                  <Link href="/quotes/upload">
                    <Upload />
                    <span>Upload Quote</span>
                    <span className="ml-auto bg-purple-100 text-purple-600 text-xs px-2 py-0.5 rounded">AI</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        
        <SidebarGroupLabel className="mt-4">ADMINISTRATION</SidebarGroupLabel>
        <SidebarMenu>
            {adminItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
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
                <p className="font-medium text-sm">Admin User</p>
                <p className="text-xs text-muted-foreground">Latvia Operations</p>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto group-data-[collapsible=icon]:hidden">
                <Users />
            </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
