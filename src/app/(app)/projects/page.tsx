import { projects } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { ProjectClient } from "./components/client";

export default function ProjectsPage() {
  const data = projects;

  return (
    <div>
      <PageHeader title="Projects" description="Track installation projects, timelines, and assigned teams.">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Project
        </Button>
      </PageHeader>
      <ProjectClient data={data} />
    </div>
  );
}
