"use client";

import { DataTable } from "@/components/shared/data-table";
import type { TeamMember } from "@/lib/types";
import { columns } from "./columns";

interface TeamClientProps {
  data: TeamMember[];
}

export const TeamClient: React.FC<TeamClientProps> = ({ data }) => {
  return <DataTable columns={columns} data={data} title="Team Members" searchKey="name" placeholder="Search by name or email..." />;
};
