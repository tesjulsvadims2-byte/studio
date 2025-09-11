"use client";

import { DataTable } from "@/components/shared/data-table";
import type { Customer } from "@/lib/types";
import { columns } from "./columns";

interface CustomerClientProps {
  data: Customer[];
}

export const CustomerClient: React.FC<CustomerClientProps> = ({ data }) => {
  return <DataTable columns={columns} data={data} title="Customers" searchKey="name" placeholder="Search customers by name, phone, or email..."/>;
};
