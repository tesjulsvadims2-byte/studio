
import { db } from "@/lib/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import type { Accessory } from "../product-catalog/types";
import { PageHeader } from "@/components/shared/page-header";
import { InventoryClient } from "./components/client";

// This is a placeholder type. In the future, this would come from a dedicated 'inventory' collection.
export interface InventoryItem extends Accessory {
  stockQty: number;
  minStock: number;
}

async function getInventoryData(): Promise<InventoryItem[]> {
    const accessoriesCollection = collection(db, "accessories");
    const accessoriesSnapshot = await getDocs(query(accessoriesCollection));
    
    // For now, we'll mock inventory data based on accessories
    const inventory: InventoryItem[] = accessoriesSnapshot.docs.map(doc => {
        const accessory = { id: doc.id, ...doc.data() } as Accessory;
        // Mock data: In a real app, this would come from an 'inventory' collection
        return {
            ...accessory,
            stockQty: Math.floor(Math.random() * 100), // Random stock
            minStock: 10, // Default minimum stock
        };
    });

    return inventory;
}

export default async function InventoryPage() {
  const data = await getInventoryData();

  return (
    <div className="space-y-6">
       <PageHeader title="Inventārs" description="Pārvaldiet savu produktu krājumu līmeni." />
       <InventoryClient data={data} />
    </div>
  );
}
