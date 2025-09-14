
"use client";

import { useState, useMemo, useEffect } from "react";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, app } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable } from "@/components/shared/data-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, PlusCircle, Trash2 } from "lucide-react";
import { getProfileColumns, getGlassPackageColumns, getAccessoryColumns } from "./columns";
import type { Profile, GlassPackage, Accessory } from "../types";
import { CrudDialog } from "./crud-dialog";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import Image from "next/image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// Define types for calculator settings
type OpeningType = { id: string; name: string; imageUrl: string; };
type DivisionType = { id: string; name: string; imageUrl: string; openings: OpeningType[]; };
type ConstructionType = { id: string; name: string; imageUrl: string; divisions: DivisionType[]; };


interface CatalogClientProps {
  profiles: Profile[];
  glassPackages: GlassPackage[];
  accessories: Accessory[];
  settings: { vatPercent: number, currency: string, id: string };
  isAdmin: boolean;
}

const storage = getStorage(app);

const initialCalculatorSettings: ConstructionType[] = [
  { id: 'logi', name: 'Logs', imageUrl: '', divisions: [] },
  { id: 'durvis', name: 'Ārdurvis', imageUrl: '', divisions: [] },
  { id: 'bidamas', name: 'Bīdāmās durvis', imageUrl: '', divisions: [] }
];


export const CatalogClient: React.FC<CatalogClientProps> = ({
  profiles: initialProfiles,
  glassPackages: initialGlassPackages,
  accessories: initialAccessories,
  settings: initialSettings,
  isAdmin,
}) => {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [glassPackages, setGlassPackages] = useState<GlassPackage[]>(initialGlassPackages);
  const [accessories, setAccessories] = useState<Accessory[]>(initialAccessories);
  const [settings, setSettings] = useState(initialSettings);
  
  const [dialogState, setDialogState] = useState({ isOpen: false, type: null, data: null });
  const [deleteDialogState, setDeleteDialogState] = useState({ isOpen: false, type: null, data: null });

  const [calculatorSettings, setCalculatorSettings] = useState<ConstructionType[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [editingPath, setEditingPath] = useState<string[] | null>(null);

  const DB_DOC_ID = 'main-v3'; // Use a new version for the dynamic structure

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'calculator-settings', DB_DOC_ID);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && docSnap.data().settings) {
        setCalculatorSettings(docSnap.data().settings);
      } else {
        await setDoc(docRef, { settings: initialCalculatorSettings });
        setCalculatorSettings(initialCalculatorSettings);
      }
    };
    fetchSettings();
  }, []);

  const saveSettings = async (newSettings: ConstructionType[]) => {
    setCalculatorSettings(newSettings);
    const docRef = doc(db, 'calculator-settings', DB_DOC_ID);
    await setDoc(docRef, { settings: newSettings });
    toast({ title: 'Saglabāts!', description: 'Kalkulatora iestatījumi atjaunināti.' });
  };

  const handleImageUpload = async (path: string[], file: File) => {
    if (!file || !isAdmin) return;

    const storagePath = `calculator-images-v3/${path.join('-')}/${file.name}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    toast({ title: "Uzsāk attēla augšupielādi..." });

    uploadTask.on('state_changed', 
      () => {}, 
      (error) => {
        toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
      }, 
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then(async (downloadURL) => {
          const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
          
          const construction = newSettings.find(c => c.id === path[0]);
          if (!construction) return;

          if (path.length === 1) { // Update construction image
              construction.imageUrl = downloadURL;
          } else if (path.length === 3 && path[1] === 'divisions') { // Update division image
              const division = construction.divisions?.find(d => d.id === path[2]);
              if (division) {
                  division.imageUrl = downloadURL;
              }
          } else if (path.length === 5 && path[1] === 'divisions' && path[3] === 'openings') { // Update opening image
              const division = construction.divisions?.find(d => d.id === path[2]);
              const opening = division?.openings?.find(o => o.id === path[4]);
              if (opening) {
                  opening.imageUrl = downloadURL;
              }
          }

          saveSettings(newSettings);
        });
      }
    );
  };

  const handleAddItem = async (path: string[]) => {
    if (!newItemName.trim()) {
        toast({ variant: 'destructive', title: 'Nosaukums ir obligāts'});
        return;
    }
    const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
    const newItem = { id: `${Date.now()}`, name: newItemName, imageUrl: '' };

    if (path.length === 1) { // Adding a division
        const cons = newSettings.find(c => c.id === path[0]);
        if(cons) {
            if(!cons.divisions) cons.divisions = [];
            cons.divisions.push({ ...newItem, openings: [] });
        }
    } else if (path.length === 3) { // Adding an opening
        const cons = newSettings.find(c => c.id === path[0]);
        const div = cons?.divisions?.find(d => d.id === path[2]);
        if (div) {
            if(!div.openings) div.openings = [];
            div.openings.push(newItem);
        }
    }

    await saveSettings(newSettings);
    setNewItemName('');
    setEditingPath(null);
  };

  const handleRemoveItem = async (path: string[]) => {
      if (!confirm('Vai tiešām vēlaties dzēst šo elementu un visus tā apakšelementus?')) return;
      
      const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
      if(path.length === 2) { // Removing a division
          const cons = newSettings.find(c => c.id === path[0]);
          if(cons) cons.divisions = cons.divisions.filter(d => d.id !== path[1]);
      } else if (path.length === 4) { // Removing an opening
          const cons = newSettings.find(c => c.id === path[0]);
          const div = cons?.divisions?.find(d => d.id === path[2]);
          if (div && div.openings) div.openings = div.openings.filter(o => o.id !== path[3]);
      }
      await saveSettings(newSettings);
  }

  const renderInlineForm = (path: string[]) => (
    <div className="p-4 mt-2 border rounded-md bg-slate-50 flex items-center gap-2">
        <Input
            placeholder="Jauns nosaukums..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="flex-grow"
        />
        <Button onClick={() => handleAddItem(path)}>Saglabāt</Button>
        <Button variant="outline" onClick={() => { setEditingPath(null); setNewItemName(''); }}>Atcelt</Button>
    </div>
  );

  const handleSave = async (type: string, data: any) => {};
  const handleDelete = async () => {};
  const handleToggleActive = async (item: Profile | Accessory, isActive: boolean) => {};

  const handleSettingsSave = async () => {
    if (!isAdmin) return;
    const settingsRef = doc(db, "settings", settings.id);
    try {
      await updateDoc(settingsRef, {
        vatPercent: settings.vatPercent,
        currency: settings.currency,
      });
      toast({ title: 'Saglabāts!', description: 'Globālie iestatījumi atjaunināti.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Kļūda', description: 'Neizdevās saglabāt iestatījumus.' });
      console.error("Error updating settings: ", error);
    }
  };

  const columnProps = { onEdit: (item: any) => {}, onDelete: (item: any) => {}, onToggleActive: handleToggleActive, isAdmin };


  return (
    <>
    <CrudDialog dialogState={dialogState} onClose={() => setDialogState({ isOpen: false, type: null, data: null })} onSave={handleSave} profiles={profiles}/>
    <ConfirmDeleteDialog dialogState={deleteDialogState} onClose={() => setDeleteDialogState({ isOpen: false, type: null, data: null })} onConfirm={handleDelete}/>
    
    <Tabs defaultValue="profiles" className="mt-4">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="profiles">Profili</TabsTrigger>
        <TabsTrigger value="glassPackages">Stikla Paketes</TabsTrigger>
        <TabsTrigger value="accessories">Aprīkojums</TabsTrigger>
        <TabsTrigger value="settings">Iestatījumi</TabsTrigger>
        <TabsTrigger value="calculator-images">Kalkulatora Bildes</TabsTrigger>
      </TabsList>
      
       <TabsContent value="profiles"><DataTable columns={getProfileColumns(columnProps)} data={profiles} title="Profili"/></TabsContent>
       <TabsContent value="glassPackages"><DataTable columns={getGlassPackageColumns(columnProps)} data={glassPackages} title="Stikla Paketes"/></TabsContent>
       <TabsContent value="accessories"><DataTable columns={getAccessoryColumns(columnProps)} data={accessories} title="Aprīkojums"/></TabsContent>

      <TabsContent value="settings">
        <Card>
          <CardHeader>
            <CardTitle>Globālie iestatījumi</CardTitle>
            <CardDescription>Pārvaldiet PVN procentu un valūtu globāli visā lietotnē.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vatPercent">PVN Procents (%)</Label>
              <Input 
                id="vatPercent" 
                type="number" 
                value={settings.vatPercent} 
                onChange={(e) => setSettings({...settings, vatPercent: Number(e.target.value)})} 
                disabled={!isAdmin} 
                className="max-w-xs"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Valūta</Label>
              <Input 
                id="currency" 
                value={settings.currency} 
                onChange={(e) => setSettings({...settings, currency: e.target.value})} 
                disabled={!isAdmin} 
                className="max-w-xs"
              />
            </div>
            <Button onClick={handleSettingsSave} disabled={!isAdmin}>Saglabāt Iestatījumus</Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="calculator-images">
        <Card>
          <CardHeader>
            <CardTitle>Kalkulatora Attēlu Konfigurācija</CardTitle>
            <CardDescription>Pārvaldiet attēlus, kas tiek rādīti katrā kalkulatora solī. Pievienojiet vai noņemiet sadalījumus un vēršanās tipus pēc nepieciešamības.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {(calculatorSettings || []).map((construction) => (
                <AccordionItem value={`construction-${construction.id}`} key={construction.id}>
                  <AccordionTrigger>{construction.name}</AccordionTrigger>
                  <AccordionContent className="pl-4">
                    <div className="border p-4 rounded-md space-y-4 bg-slate-50/50">
                      <Label className="font-semibold">Konstrukcijas Attēls</Label>
                      {construction.imageUrl && (
                          <div className="relative w-32 h-32 mt-2">
                            <Image 
                              src={construction.imageUrl} 
                              alt={construction.name} 
                              fill 
                              sizes="128px" 
                              className="object-contain" 
                            />
                          </div>
                      )}
                      <Input type="file" onChange={(e) => handleImageUpload([construction.id], e.target.files[0])} disabled={!isAdmin} className="max-w-xs" />
                    </div>

                    <div className="mt-6 pl-4">
                        <h3 className="text-lg font-semibold">Sadalījumi</h3>
                        <div className="space-y-4 mt-2">
                            {(construction.divisions || []).map(division => (
                                <div key={division.id} className="border p-4 rounded-lg bg-white shadow-sm">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold text-md">{division.name}</p>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveItem([construction.id, division.id])} disabled={!isAdmin}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                    </div>
                                    <div className="mt-2 space-y-2">
                                        <Label>Sadalījuma Attēls</Label>
                                        {division.imageUrl && (
                                          <div className="relative w-32 h-32 mt-2">
                                            <Image 
                                              src={division.imageUrl} 
                                              alt={division.name} 
                                              fill 
                                              sizes="128px" 
                                              className="object-contain" 
                                            />
                                          </div>
                                        )}
                                        <Input type="file" onChange={(e) => handleImageUpload([construction.id, 'divisions', division.id], e.target.files[0])} disabled={!isAdmin} className="max-w-xs" />
                                    </div>

                                    <div className="mt-4 pl-4">
                                        <h4 className="font-semibold">Vēršanās Tipi</h4>
                                         <div className="space-y-3 mt-2">
                                            {(division.openings || []).map(opening => (
                                                <div key={opening.id} className="flex items-center gap-4 border-b pb-2">
                                                    <p className="flex-grow">{opening.name}</p>
                                                     {opening.imageUrl && (
                                                       <div className="relative w-20 h-20">
                                                        <Image 
                                                          src={opening.imageUrl} 
                                                          alt={opening.name} 
                                                          fill 
                                                          sizes="80px" 
                                                          className="object-contain" 
                                                        />
                                                       </div>
                                                     )}
                                                    <Input type="file" onChange={(e) => handleImageUpload([construction.id, 'divisions', division.id, 'openings', opening.id], e.target.files[0])} disabled={!isAdmin} className="w-40"/>
                                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveItem([construction.id, 'divisions', division.id, 'openings', opening.id])} disabled={!isAdmin}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                                </div>
                                            ))}
                                        </div>
                                        {editingPath?.toString() === [construction.id, 'divisions', division.id].toString() ? renderInlineForm([construction.id, 'divisions', division.id]) : (
                                            <Button variant="outline" size="sm" className="mt-4" onClick={() => setEditingPath([construction.id, 'divisions', division.id])} disabled={!isAdmin}><PlusCircle className="h-4 w-4 mr-2"/>Pievienot Vēršanās Tipu</Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {editingPath?.toString() === [construction.id].toString() ? renderInlineForm([construction.id]) : (
                            <Button variant="outline" className="mt-4" onClick={() => setEditingPath([construction.id])} disabled={!isAdmin}><PlusCircle className="h-4 w-4 mr-2"/>Pievienot Sadalījumu</Button>
                        )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </TabsContent>

    </Tabs>
    </>
  );
};
