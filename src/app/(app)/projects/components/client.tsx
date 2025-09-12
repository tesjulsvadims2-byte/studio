
"use client";

import { useState }from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Project } from "@/lib/types";
import { columns } from "./columns";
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
          title: "Проект создан",
          description: `Проект "${newProject.name}" был успешно создан.`,
      });
    } catch (error) {
        console.error("Ошибка создания проекта:", error);
        toast({
            variant: "destructive",
            title: "Ошибка",
            description: "Не удалось создать проект. Пожалуйста, попробуйте еще раз.",
        });
    }
  };

  return (
    <div className="space-y-6">
        <PageHeader title="Проекты" description="Отслеживайте проекты по установке, сроки и назначенные команды.">
            <Button onClick={() => setAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Добавить проект
            </Button>
      </PageHeader>

      <AddProjectDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onProjectAdded={handleAddProject}
      />

      <DataTable columns={columns} data={projects} title="Проекты" searchKey="name" placeholder="Поиск по названию проекта..." />
    </div>
  );
};
