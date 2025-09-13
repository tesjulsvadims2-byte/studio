
import { db } from "@/lib/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { CatalogClient } from "./components/client";
import type { Profile, GlassPackage, Accessory } from "./types";


async function getCatalogData() {
    const profilesCollection = collection(db, "profiles");
    const accessoriesCollection = collection(db, "accessories");

    const [profilesSnapshot, accessoriesSnapshot] = await Promise.all([
        getDocs(query(profilesCollection)),
        getDocs(query(accessoriesCollection)),
    ]);

    const profiles = profilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Profile));
    const accessories = accessoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Accessory));

    // Extract unique glass packages from all profiles
    const allGlassOptions = profiles.flatMap(p => 
        (p.glassOptions || []).map(g => ({...g, profileName: p.name}))
    );
    const glassPackages = Array.from(new Map(allGlassOptions.map(item => [item.id, item])).values());


    return { profiles, glassPackages, accessories };
}


export default async function ProductCatalogPage() {
  const { profiles, glassPackages, accessories } = await getCatalogData();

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
      />
    </div>
  );
}
