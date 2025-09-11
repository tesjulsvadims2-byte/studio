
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
        title: "Team Member Added",
        description: `${newMember.name} has been added to the team.`,
      });
    } catch (error) {
      console.error("Error adding team member:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add team member. Please try again.",
      });
    }
  };


  return (
    <div className="space-y-6">
        <PageHeader title="Team" description="Manage user roles and permissions.">
            <Button onClick={() => setAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Member
            </Button>
        </PageHeader>
        
        <AddTeamMemberDialog
            open={isAddDialogOpen}
            onOpenChange={setAddDialogOpen}
            onMemberAdded={handleAddMember}
        />

        <DataTable columns={columns} data={teamMembers} title="Team Members" searchKey="name" placeholder="Search by name or email..." />
    </div>
  );
};
