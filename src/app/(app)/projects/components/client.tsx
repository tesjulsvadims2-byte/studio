"use client";

import { DataTable } from "@/components/shared/data-table";
import type { Project } from "@/lib/types";
import { columns } from "./columns";

interface ProjectClientProps {
  data: Project[];
}

export const ProjectClient: React.FC<ProjectClientProps> = ({ data }) => {
  return <DataTable columns={columns} data={data} title="Projects" searchKey="name" placeholder="Search by project name..." />;
};
