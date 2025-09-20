
"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Customer } from "@/lib/types";
import { getColumns } from "./columns";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Download } from "lucide-react";
import { AddCustomerDialog } from "./add-customer-dialog";
import { addDoc, collection, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface CustomerClientProps {
  data: Customer[];
}

const generateClientId = (name: string): string => {
  const letters = name.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();
  const numbers = Math.floor(1000 + Math.random() * 9000); // 3 to 5 digits, let's go with 4 for consistency
  return `${letters}${numbers}`;
}


export const CustomerClient: React.FC<CustomerClientProps> = ({ data }) => {
  const [customers, setCustomers] = useState<Customer[]>(data);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);

  const handleAddCustomer = async (newCustomer: Omit<Customer, 'id' | 'avatar' | 'interactionHistory' | 'revenue' | 'status'>) => {
    
    const clientId = generateClientId(newCustomer.name);

    const newCustomerData = {
      ...newCustomer,
      id: clientId, // Set the custom ID
      interactionHistory: [{
          date: new Date().toISOString().split('T')[0],
          type: 'Call' as const,
          notes: 'Первоначальный контакт. Клиент создан.'
      }],
      revenue: 0,
      status: 'Lead' as const,
      avatar: String(customers.length + 1), // Assign a temporary avatar ID
    };
    
    // Use setDoc with the custom ID instead of addDoc
    await setDoc(doc(db, "customers", clientId), newCustomerData);
    setCustomers(prevCustomers => [...prevCustomers, newCustomerData]);
  };

  const handleUpdateCustomer = async (updatedCustomer: Customer) => {
    const customerRef = doc(db, "customers", updatedCustomer.id);
    const { id, ...customerData } = updatedCustomer;
    await setDoc(customerRef, customerData, { merge: true });
    setCustomers(prevCustomers => 
      prevCustomers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
    );
  };

  const columns = useMemo(() => getColumns({ onCustomerUpdated: handleUpdateCustomer }), [handleUpdateCustomer]);

  return (
    <>
       <PageHeader title="Управление клиентами" description="Управляйте отношениями с клиентами и отслеживайте доходы.">
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Новый клиент
            </Button>
            <Button onClick={() => window.location.href='/quotes/upload'}>
                <Download className="mr-2 h-4 w-4" />
                Импорт предложения
            </Button>
        </div>
      </PageHeader>

      <AddCustomerDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onCustomerAdded={handleAddCustomer}
      />
      
      <DataTable columns={columns} data={customers} title="Клиенты" searchKey="name" placeholder="Поиск клиентов по имени, телефону или email..."/>
    </>
  );
};
