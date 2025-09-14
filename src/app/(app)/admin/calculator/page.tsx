
import { db } from "@/lib/firebase";
import { collection, getDocs, query, doc, getDoc } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { AdminClient } from "./components/client";
import type { Profile, GlassPackage, Accessory } from "../../product-catalog/types";

// In a real app, you would get this from your auth solution
const getCurrentUserRole = async () => {
    // This is a placeholder. Replace with your actual user role logic.
    // e.g., using Firebase Auth custom claims or a 'users' collection.
    return 'Admin'; // or 'Sales' or 'User'
}

async function getAdminData() {
    const profilesCollection = collection(db, "profiles");
    const accessoriesCollection = collection(db, "accessories");
    const settingsDocRef = doc(db, "settings", "global");

    const [profilesSnapshot, accessoriesSnapshot, settingsSnapshot] = await Promise.all([
        getDocs(query(profilesCollection)),
        getDocs(query(accessoriesCollection)),
        getDoc(settingsDocRef)
    ]);

    const profiles = profilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Profile));
    const accessories = accessoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Accessory));

    // Extract unique glass packages from all profiles
    const allGlassOptions = profiles.flatMap(p => 
        (p.glassOptions || []).map(g => ({...g, profileName: p.name, profileId: p.id}))
    );
    const glassPackages = Array.from(new Map(allGlassOptions.map(item => [item.id, item])).values());
    
    const settings = settingsSnapshot.exists() 
        ? { id: settingsSnapshot.id, ...settingsSnapshot.data() } 
        : { id: 'global', vatPercent: 21, currency: 'EUR' };


    return { profiles, glassPackages, accessories, settings };
}


export default async function AdminCalculatorPage() {
  const { profiles, glassPackages, accessories, settings } = await getAdminData();
  const userRole = await getCurrentUserRole();
  const isAdmin = userRole === 'Admin';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cenu administrēšana"
        description="Pārvaldiet visas cenas un produktus, kas tiek izmantoti kalkulatorā un piedāvājumos."
      />
      <AdminClient
        profiles={profiles}
        glassPackages={glassPackages}
        accessories={accessories}
        settings={settings as { id: string, vatPercent: number, currency: string }}
        isAdmin={isAdmin}
      />
    </div>
  );
}
