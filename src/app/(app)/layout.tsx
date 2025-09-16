
import type { PropsWithChildren } from "react";
import Header from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex bg-secondary/50">
        <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/50">
          <SidebarNav />
        </Sidebar>
        <SidebarInset className="flex-1 flex flex-col">
          <Header />
          <main className="p-4 lg:p-6 flex-1 overflow-y-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

    