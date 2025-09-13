
"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { DataTable } from "@/components/shared/data-table";
import { getProfileColumns, getGlassPackageColumns, getAccessoryColumns } from "./columns";
import type { Profile, GlassPackage, Accessory } from "../types";

interface CatalogClientProps {
  profiles: Profile[];
  glassPackages: GlassPackage[];
  accessories: Accessory[];
}

export const CatalogClient: React.FC<CatalogClientProps> = ({
  profiles,
  glassPackages,
  accessories,
}) => {
  return (
    <Tabs defaultValue="profiles">
      <TabsList>
        <TabsTrigger value="profiles">Профили</TabsTrigger>
        <TabsTrigger value="glassPackages">Стеклопакеты</TabsTrigger>
        <TabsTrigger value="accessories">Комплектующие</TabsTrigger>
      </TabsList>
      <TabsContent value="profiles">
        <DataTable
          columns={getProfileColumns()}
          data={profiles}
          title="Профили"
          searchKey="name"
          placeholder="Поиск профилей..."
        />
      </TabsContent>
      <TabsContent value="glassPackages">
        <DataTable
          columns={getGlassPackageColumns()}
          data={glassPackages}
          title="Стеклопакеты"
          searchKey="name"
          placeholder="Поиск стеклопакетов..."
        />
      </TabsContent>
      <TabsContent value="accessories">
        <DataTable
          columns={getAccessoryColumns()}
          data={accessories}
          title="Комплектующие и услуги"
          searchKey="name"
          placeholder="Поиск комплектующих..."
        />
      </TabsContent>
    </Tabs>
  );
};
