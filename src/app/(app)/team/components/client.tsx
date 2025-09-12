
"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { TeamMember } from "@/lib/types";
import { columns } from "./columns";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { AddTeamMemberDialog } from "./add-team-member-dialog";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface TeamClientProps {
  data: TeamMember[];
}

export const TeamClient: React.FC<TeamClientProps> = ({ data }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(data);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddMember = async (newMemberData: Omit<TeamMember, 'id' | 'avatar'>) => {
    const newMember = {
      ...newMemberData,
      avatar: String(Math.floor(Math.random() * 50) + 1), // Random avatar
    };

    try {
      const docRef = await addDoc(collection(db, "teamMembers"), newMember);
      setTeamMembers(prevMembers => [...prevMembers, { ...newMember, id: docRef.id }]);
      toast({
        title: "Сотрудник добавлен",
        description: `${newMember.name} был добавлен в команду.`,
      });
    } catch (error) {
      console.error("Ошибка добавления сотрудника:", error);
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Не удалось добавить сотрудника. Пожалуйста, попробуйте еще раз.",
      });
    }
  };


  return (
    <div className="space-y-6">
        <PageHeader title="Команда" description="Управляйте ролями пользователей и разрешениями.">
            <Button onClick={() => setAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Добавить сотрудника
            </Button>
        </PageHeader>
        
        <AddTeamMemberDialog
            open={isAddDialogOpen}
            onOpenChange={setAddDialogOpen}
            onMemberAdded={handleAddMember}
        />

        <DataTable columns={columns} data={teamMembers} title="Сотрудники" searchKey="name" placeholder="Поиск по имени или email..." />
    </div>
  );
};
