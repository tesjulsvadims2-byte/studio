
import { db } from "@/lib/firebase";
import { collection, getDocs, query, doc, getDoc } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { AdminClient } from "./components/client";
import type { Profile, GlassPackage, Accessory } from "../../product-catalog/types";


async function getAdminData() {
    const profilesCollection = collection(db, "profiles");
    const accessoriesCollection = collection(db, "accessories");
    const settingsDoc = doc(db, "settings", "global");

    const [profilesSnapshot, accessoriesSnapshot, settingsSnapshot] = await Promise.all([
        getDocs(query(profilesCollection)),
        getDocs(query(accessoriesCollection)),
        getDoc(settingsDoc)
    ]);

    const profiles = profilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Profile));
    const accessories = accessoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Accessory));

    // Extract unique glass packages from all profiles
    const allGlassOptions = profiles.flatMap(p => 
        (p.glassOptions || []).map(g => ({...g, profileName: p.name}))
    );
    const glassPackages = Array.from(new Map(allGlassOptions.map(item => [item.id, item])).values());
    
    const settings = settingsSnapshot.exists() ? settingsSnapshot.data() : { vatPercent: 21, currency: 'EUR' };


    return { profiles, glassPackages, accessories, settings };
}


export default async function AdminCalculatorPage() {
  const { profiles, glassPackages, accessories, settings } = await getAdminData();

  // NOTE: In a real app, you would implement role-based access control here.
  // For now, we assume the user is an admin.
  // const user = await getCurrentUser();
  // if (user.role !== 'Admin') { redirect('/dashboard'); }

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
        settings={settings}
      />
    </div>
  );
}
