
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import type { TeamMember } from "@/lib/types";
import { TeamClient } from "./components/client";

async function getTeamMembers(): Promise<TeamMember[]> {
    const teamMembersCollection = collection(db, "teamMembers");
    const q = query(teamMembersCollection, orderBy("name", "asc"));
    const teamMemberSnapshot = await getDocs(q);
    const teamMembersList = teamMemberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMember));
    return teamMembersList;
}

export default async function TeamPage() {
  const data = await getTeamMembers();

  return (
    <TeamClient data={data} />
  );
}
