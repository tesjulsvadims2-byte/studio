"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, doc, setDoc } from "firebase/firestore";
import type { Customer } from "@/lib/types";
import { quotes } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Download } from "lucide-react";
import { CustomerClient } from "./components/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserPlus, Euro } from 'lucide-react';
import { AddCustomerDialog } from "./components/add-customer-dialog";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  
  useEffect(() => {
    const fetchCustomers = async () => {
      const customersCollection = collection(db, "customers");
      const customerSnapshot = await getDocs(customersCollection);
      const customersList = customerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
      setCustomers(customersList);
      setLoading(false);
    };

    fetchCustomers();
  }, []);

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === 'Active').length;
  const newLeads = customers.filter(c => c.status === 'Lead').length;
  const totalRevenue = quotes.filter(q => q.status === 'Accepted').reduce((sum, q) => sum + q.amount, 0);

  const stats = [
    { title: "Total Customers", value: totalCustomers, icon: Users },
    { title: "Active Customers", value: activeCustomers, icon: UserCheck },
    { title: "New Leads", value: newLeads, icon: UserPlus },
    { title: "Total Revenue", value: `€${new Intl.NumberFormat('de-DE').format(totalRevenue)}`, icon: Euro }
  ];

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
    };
    
    const docRef = await addDoc(collection(db, "customers"), newCustomerData);
    setCustomers(prevCustomers => [...prevCustomers, { ...newCustomerData, id: docRef.id, avatar: String(prevCustomers.length + 1) }]);
  };

  const handleUpdateCustomer = async (updatedCustomer: Customer) => {
    const customerRef = doc(db, "customers", updatedCustomer.id);
    const { id, ...customerData } = updatedCustomer;
    await setDoc(customerRef, customerData, { merge: true });
    setCustomers(prevCustomers => 
      prevCustomers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
    );
  };

  if (loading) {
      return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
       <AddCustomerDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onCustomerAdded={handleAddCustomer}
      />
      <PageHeader title="Customer Management" description="Manage your customer relationships and track revenue.">
        <div className="flex gap-2">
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
            <Card key={index} className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <div className="p-2 bg-secondary rounded-lg">
                      <stat.icon className="h-5 w-5 text-primary" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold">{stat.value}</div>
                </CardContent>
            </Card>
        ))}
      </div>

      <CustomerClient data={customers} onCustomerUpdated={handleUpdateCustomer} />
    </div>
  );
}
