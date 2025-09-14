
"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { InventoryItem } from "../page";
import { getColumns } from "./columns";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";

interface InventoryClientProps {
  data: InventoryItem[];
}

export const InventoryClient: React.FC<InventoryClientProps> = ({ data }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>(data);

  const lowStockItems = inventory.filter(item => item.stockQty < item.minStock);

  return (
    <div className="space-y-6">
      <PageHeader title="Инвентарь" description="Управляйте своим инвентарем и отслеживайте уровень запасов.">
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Pievienot Krājumu
        </Button>
      </PageHeader>
      
      {lowStockItems.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Brīdinājums par zemu krājumu</AlertTitle>
          <AlertDescription>
            {lowStockItems.length} precēm ir zems krājumu līmenis. Lūdzu, papildiniet krājumus.
          </AlertDescription>
        </Alert>
      )}

      <DataTable
        columns={getColumns()}
        data={inventory}
        title="Krājuma statuss"
        searchKey="name"
        placeholder="Meklēt preci..."
        showTypeFilters={false}
      />
    </div>
  );
};
