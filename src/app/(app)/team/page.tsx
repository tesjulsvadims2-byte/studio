import { teamMembers } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { TeamClient } from "./components/client";

export default function TeamPage() {
  const data = teamMembers;

  return (
    <div>
      <PageHeader title="Team" description="Manage user roles and permissions.">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Member
        </Button>
      </PageHeader>
      <TeamClient data={data} />
    </div>
  );
}
