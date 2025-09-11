"use client";

import { useState }from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Project } from "@/lib/types";
import { getColumns } from "./columns";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { AddProjectDialog } from "./add-project-dialog";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface ProjectClientProps {
  data: Project[];
}

export const ProjectClient: React.FC<ProjectClientProps> = ({ data }) => {
  const [projects, setProjects] = useState<Project[]>(data);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddProject = async (newProjectData: Omit<Project, 'id' | 'status'>) => {
     const newProject: Omit<Project, 'id'> = {
      ...newProjectData,
      status: 'Not Started',
    };

    try {
      const docRef = await addDoc(collection(db, "projects"), newProject);
      setProjects(prevProjects => [...prevProjects, { ...newProject, id: docRef.id }]);
      toast({
          title: "Project Created",
          description: `Project "${newProject.name}" has been successfully created.`,
      });
    } catch (error) {
        console.error("Error creating project:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to create the project. Please try again.",
        });
    }
  };

  const columns = getColumns();

  return (
    <div className="space-y-6">
        <PageHeader title="Projects" description="Track installation projects, timelines, and assigned teams.">
            <Button onClick={() => setAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Project
            </Button>
      </PageHeader>

      <AddProjectDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onProjectAdded={handleAddProject}
      />

      <DataTable columns={columns} data={projects} title="Projects" searchKey="name" placeholder="Search by project name..." />
    </div>
  );
};
