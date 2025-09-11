import type { PropsWithChildren } from "react";
import Header from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/50">
          <SidebarNav />
        </Sidebar>
        <SidebarInset>
          <Header />
          <main className="p-4 lg:p-6 bg-secondary/50 flex-1">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
