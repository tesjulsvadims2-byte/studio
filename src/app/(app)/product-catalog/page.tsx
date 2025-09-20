

import { db } from "@/lib/firebase";
import { collection, getDocs, query, doc, getDoc } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { CatalogClient } from "./components/client";
import type { Profile, GlassPackage, Accessory, Color, BusinessSettings } from "./types";

// In a real app, you would get this from your auth solution
const getCurrentUserRole = async () => {
    // This is a placeholder. Replace with your actual user role logic.
    // e.g., using Firebase Auth custom claims or a 'users' collection.
    return 'Admin'; // or 'Sales' or 'User'
}

async function getCatalogData() {
    const profilesCollection = collection(db, "profiles");
    const accessoriesCollection = collection(db, "accessories");
    const colorsCollection = collection(db, "colors");
    const glassPackagesCollection = collection(db, "glass-packages");
    const settingsDocRef = doc(db, "settings", "global");
    const businessSettingsDocRef = doc(db, "business-settings", "main");

    const [profilesSnapshot, accessoriesSnapshot, colorsSnapshot, glassPackagesSnapshot, settingsSnapshot, businessSettingsSnapshot] = await Promise.all([
        getDocs(query(profilesCollection)),
        getDocs(query(accessoriesCollection)),
        getDocs(query(colorsCollection)),
        getDocs(query(glassPackagesCollection)),
        getDoc(settingsDocRef),
        getDoc(businessSettingsDocRef),
    ]);

    const profiles = profilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Profile));
    const accessories = accessoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Accessory));
    const colors = colorsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Color));
    const glassPackages = glassPackagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GlassPackage));
    
    const settings = settingsSnapshot.exists() 
        ? { id: settingsSnapshot.id, ...settingsSnapshot.data() } 
        : { id: 'global', vatPercent: 21, currency: 'EUR' };

    const businessSettings = businessSettingsSnapshot.exists()
        ? { ...businessSettingsSnapshot.data() } as BusinessSettings
        : null;


    return { profiles, glassPackages, accessories, colors, settings, businessSettings };
}


export default async function ProductCatalogPage() {
  const { profiles, glassPackages, accessories, colors, settings, businessSettings } = await getCatalogData();
  const userRole = await getCurrentUserRole();
  const isAdmin = userRole === 'Admin';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Каталог товаров"
        description="Единый источник информации для всех товаров, используемых в калькуляторе и предложениях."
      />
      <CatalogClient
        profiles={profiles}
        glassPackages={glassPackages}
        accessories={accessories}
        colors={colors}
        settings={settings as { id: string, vatPercent: number, currency: string }}
        businessSettings={businessSettings}
        isAdmin={isAdmin}
      />
    </div>
  );
}
