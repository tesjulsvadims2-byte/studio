import { customers } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { CustomerClient } from "./components/client";

export default function CustomersPage() {
  // In a real app, you'd fetch this data from an API
  const data = customers;

  return (
    <div>
      <PageHeader title="Customers" description="Manage your customer profiles, interactions, and notes.">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </PageHeader>
      <CustomerClient data={data} />
    </div>
  );
}
