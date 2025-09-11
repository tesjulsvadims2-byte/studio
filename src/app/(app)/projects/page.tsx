import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { Project } from "@/lib/types";
import { ProjectClient } from "./components/client";

async function getProjects(): Promise<Project[]> {
    const projectsCollection = collection(db, "projects");
    const q = query(projectsCollection, orderBy("startDate", "desc"));
    const projectSnapshot = await getDocs(q);
    const projectsList = projectSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
    return projectsList;
}

export default async function ProjectsPage() {
  const data = await getProjects();

  return (
    <ProjectClient data={data} />
  );
}
