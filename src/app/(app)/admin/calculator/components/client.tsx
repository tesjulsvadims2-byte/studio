
"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable } from "@/components/shared/data-table";
import { getProfileColumns, getGlassPackageColumns, getAccessoryColumns } from "./columns";
import type { Profile, GlassPackage, Accessory } from "../../../product-catalog/types";

interface AdminClientProps {
  profiles: Profile[];
  glassPackages: GlassPackage[];
  accessories: Accessory[];
  settings: { vatPercent: number, currency: string };
}

export const AdminClient: React.FC<AdminClientProps> = ({
  profiles,
  glassPackages,
  accessories,
  settings,
}) => {
  return (
    <Tabs defaultValue="profiles">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="profiles">Profili</TabsTrigger>
        <TabsTrigger value="glassPackages">Stikla Paketes</TabsTrigger>
        <TabsTrigger value="accessories">Aprīkojums</TabsTrigger>
        <TabsTrigger value="settings">Iestatījumi</TabsTrigger>
      </TabsList>
      
      <TabsContent value="profiles">
        <DataTable
          columns={getProfileColumns()}
          data={profiles}
          title="Profili"
          searchKey="name"
          placeholder="Meklēt profilus..."
          showTypeFilters={false}
        />
      </TabsContent>
      
      <TabsContent value="glassPackages">
        <DataTable
          columns={getGlassPackageColumns()}
          data={glassPackages}
          title="Stikla Paketes"
          searchKey="name"
          placeholder="Meklēt stikla paketes..."
          showTypeFilters={false}
        />
      </TabsContent>
      
      <TabsContent value="accessories">
        <DataTable
          columns={getAccessoryColumns()}
          data={accessories}
          title="Aprīkojums un Pakalpojumi"
          searchKey="name"
          placeholder="Meklēt aprīkojumu..."
          showTypeFilters={false}
        />
      </TabsContent>

      <TabsContent value="settings">
        <Card>
            <CardHeader>
                <CardTitle>Globālie iestatījumi</CardTitle>
                <CardDescription>Šie iestatījumi attiecas uz visu pieteikumu, ieskaitot kalkulatoru un piedāvājumus.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="vat">PVN Likme (%)</Label>
                    <Input id="vat" type="number" defaultValue={settings.vatPercent} className="max-w-xs" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="currency">Valūta</Label>
                    <Input id="currency" defaultValue={settings.currency} className="max-w-xs" />
                </div>
                <Button>Saglabāt izmaiņas</Button>
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};
