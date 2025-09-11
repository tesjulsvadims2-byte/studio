import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserNav } from "./user-nav";
import { Search, Bell } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 lg:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex flex-col">
        <h1 className="text-lg font-semibold">Customers</h1>
        <p className="text-sm text-muted-foreground">ceturtdiena, 2025. gada 11. septembris</p>
      </div>
      <div className="flex-1 flex justify-end items-center gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search customers, projects..." className="pl-9 bg-secondary border-none" />
        </div>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 justify-center items-center text-white text-[8px]">3</span>
          </span>
        </Button>
        <UserNav />
      </div>
    </header>
  );
}
