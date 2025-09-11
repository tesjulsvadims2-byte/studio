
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
  stats: { title: string; value: string | number; icon: React.ElementType }[];
}

export const CustomerClient: React.FC<CustomerClientProps> = ({ data, stats }) => {
  const [customers, setCustomers] = useState<Customer[]>(data);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);

  const handleAddCustomer = async (newCustomer: Omit<Customer, 'id' | 'avatar' | 'interactionHistory' | 'revenue' | 'status'>) => {
    const newCustomerData = {
      ...newCustomer,
      interactionHistory: [{
          date: new Date().toISOString().split('T')[0],
          type: 'Call' as const,
          notes: 'Initial contact. Customer created.'
      }],
      revenue: 0,
      status: 'Lead' as const,
      avatar: String(customers.length + 1), // Assign a temporary avatar ID
    };
    
    const docRef = await addDoc(collection(db, "customers"), newCustomerData);
    setCustomers(prevCustomers => [...prevCustomers, { ...newCustomerData, id: docRef.id }]);
  };

  const handleUpdateCustomer = async (updatedCustomer: Customer) => {
    const customerRef = doc(db, "customers", updatedCustomer.id);
    const { id, ...customerData } = updatedCustomer;
    await setDoc(customerRef, customerData, { merge: true });
    setCustomers(prevCustomers => 
      prevCustomers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
    );
  };

  const columns = useMemo(() => getColumns({ onCustomerUpdated: handleUpdateCustomer }), []);

  return (
    <div className="space-y-6">
       <PageHeader title="Customer Management" description="Manage your customer relationships and track revenue.">
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Customer
            </Button>
            <Button onClick={() => window.location.href='/quotes/upload'}>
                <Download className="mr-2 h-4 w-4" />
                Import Quote
            </Button>
        </div>
      </PageHeader>

      <AddCustomerDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onCustomerAdded={handleAddCustomer}
      />
      
      <DataTable columns={columns} data={customers} title="Customers" searchKey="name" placeholder="Search customers by name, phone, or email..."/>
    </div>
  );
};
