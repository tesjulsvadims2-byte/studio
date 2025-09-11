
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Customer } from "@/lib/types";
import { quotes } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerClient } from "./components/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserPlus, Euro } from 'lucide-react';

async function getCustomers(): Promise<Customer[]> {
    const customersCollection = collection(db, "customers");
    const customerSnapshot = await getDocs(customersCollection);
    const customersList = customerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
    return customersList;
}


export default async function CustomersPage() {
  const customers = await getCustomers();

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
  
  return (
    <div className="space-y-6">
      <PageHeader title="Customer Management" description="Manage your customer relationships and track revenue." />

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

      <CustomerClient data={customers} />
    </div>
  );
}
