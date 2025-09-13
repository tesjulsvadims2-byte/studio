
"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { InventoryItem } from "../page";
import { getColumns } from "./columns";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface InventoryClientProps {
  data: InventoryItem[];
}

export const InventoryClient: React.FC<InventoryClientProps> = ({ data }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>(data);

  const lowStockItems = inventory.filter(item => item.stockQty < item.minStock);

  return (
    <>
      {lowStockItems.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Brīdinājums par zemu krājumu</AlertTitle>
          <AlertDescription>
            {lowStockItems.length} precēm ir zems krājumu līmenis. Lūdzu, papildiniet krājumus.
          </AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Pievienot Krājumu
        </Button>
      </div>
      <DataTable
        columns={getColumns()}
        data={inventory}
        title="Krājuma statuss"
        searchKey="name"
        placeholder="Meklēt preci..."
        showTypeFilters={false}
      />
    </>
  );
};
