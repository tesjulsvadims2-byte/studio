"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Customer } from "@/lib/types";
import { getColumns } from "./columns";

interface CustomerClientProps {
  data: Customer[];
  onCustomerUpdated: (customer: Customer) => void;
}

export const CustomerClient: React.FC<CustomerClientProps> = ({ data, onCustomerUpdated }) => {
  const columns = useMemo(() => getColumns({ onCustomerUpdated }), [onCustomerUpdated]);
  return <DataTable columns={columns} data={data} title="Customers" searchKey="name" placeholder="Search customers by name, phone, or email..."/>;
};
