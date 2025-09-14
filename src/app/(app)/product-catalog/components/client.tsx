
"use client";

import { useState, useMemo, useEffect } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc, updateDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, app } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { getProfileColumns, getGlassPackageColumns, getAccessoryColumns } from "./columns";
import type { Profile, GlassPackage, Accessory } from "../types";
import { CrudDialog } from "./crud-dialog";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";


interface CatalogClientProps {
  profiles: Profile[];
  glassPackages: GlassPackage[];
  accessories: Accessory[];
  settings: { vatPercent: number, currency: string, id: string };
  isAdmin: boolean;
}

type DialogState = {
    isOpen: boolean;
    type: 'profile' | 'glassPackage' | 'accessory' | null;
    data: any | null;
}

type DeleteDialogState = {
    isOpen: boolean;
    type: 'profile' | 'glassPackage' | 'accessory' | null;
    data: any | null;
}

const storage = getStorage(app);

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
  
  const [dialogState, setDialogState] = useState<DialogState>({ isOpen: false, type: null, data: null });
  const [deleteDialogState, setDeleteDialogState] = useState<DeleteDialogState>({ isOpen: false, type: null, data: null });

  const handleSave = async (type: string, data: any) => {
    const isEditing = !!data.id;
    const collectionName = `${type}s`;
    let itemData = { ...data };

    try {
      // Handle file upload for profiles
      if (type === 'profile' && itemData.imageFile && itemData.imageFile.length > 0) {
        const file = itemData.imageFile[0];
        const storageRef = ref(storage, `profile-images/${itemData.id || `new_${Date.now()}`}/${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        toast({ title: "Uzsāk attēla augšupielādi..." });

        const downloadURL = await new Promise<string>((resolve, reject) => {
          uploadTask.on('state_changed',
            (snapshot) => {
              // Progress logic removed to avoid hanging UI
            },
            (error) => {
              console.error("Upload failed:", error);
              toast({ variant: 'destructive', title: 'Attēla augšupielādes kļūda', description: `Neizdevās augšupielādēt attēlu: ${error.message}` });
              reject(error);
            },
            () => {
              getDownloadURL(uploadTask.snapshot.ref).then((url) => {
                toast({ title: "Attēls veiksmīgi augšupielādēts!" });
                resolve(url);
              });
            }
          );
        });

        itemData.imageUrl = downloadURL;
      }
      delete itemData.imageFile; // Remove file object before saving to Firestore

      if (isEditing) {
        const { id, ...dataToUpdate } = itemData;
        if(type === 'glassPackage') {
          const profileToUpdate = profiles.find(p => p.id === dataToUpdate.profileId);
          if (profileToUpdate) {
            const updatedGlassOptions = profileToUpdate.glassOptions.map(g => g.id === id ? { ...g, ...dataToUpdate } : g);
            await updateDoc(doc(db, "profiles", profileToUpdate.id), { glassOptions: updatedGlassOptions });
            const updatedProfiles = profiles.map(p => p.id === profileToUpdate.id ? {...p, glassOptions: updatedGlassOptions} : p);
            setProfiles(updatedProfiles);
            const newGlassPackages = updatedProfiles.flatMap(p => (p.glassOptions || []).map(g => ({...g, profileName: p.name, profileId: p.id})));
            setGlassPackages(Array.from(new Map(newGlassPackages.map(item => [item.id, item])).values()));
          }
        } else {
          await updateDoc(doc(db, collectionName, id), dataToUpdate);
          if (type === 'profile') setProfiles(prev => prev.map(p => p.id === id ? itemData : p));
          if (type === 'accessory') setAccessories(prev => prev.map(a => a.id === id ? itemData : a));
        }
      } else {
        if(type === 'glassPackage') {
          const profileToUpdate = profiles.find(p => p.id === itemData.profileId);
          if (profileToUpdate) {
            const newGlassOption = { ...itemData, id: `glass-${Date.now()}`};
            const updatedGlassOptions = [...(profileToUpdate.glassOptions || []), newGlassOption];
            await updateDoc(doc(db, "profiles", profileToUpdate.id), { glassOptions: updatedGlassOptions });
            const updatedProfiles = profiles.map(p => p.id === profileToUpdate.id ? {...p, glassOptions: updatedGlassOptions} : p);
            setProfiles(updatedProfiles);
            const newGlassPackages = updatedProfiles.flatMap(p => (p.glassOptions || []).map(g => ({...g, profileName: p.name, profileId: p.id})));
            setGlassPackages(Array.from(new Map(newGlassPackages.map(item => [item.id, item])).values()));
          }
        } else {
          const docRef = await addDoc(collection(db, collectionName), itemData);
          const newItem = { ...itemData, id: docRef.id };
          if (type === 'profile') setProfiles(prev => [...prev, newItem]);
          if (type === 'accessory') setAccessories(prev => [...prev, newItem]);
        }
      }
      toast({ title: `Veiksmīgi saglabāts!`, description: `${itemData.name} dati ir atjaunināti.` });
    } catch (error) {
      console.error("Error saving item:", error);
      // Avoid showing generic error if a specific upload error was already shown
      if (!(error.code && error.code.startsWith('storage/'))) {
        toast({ variant: 'destructive', title: `Kļūda saglabājot!`, description: `Neizdevās saglabāt datus. Kļūda: ${error.message}` });
      }
    }
    setDialogState({ isOpen: false, type: null, data: null });
  };
  
  const handleDelete = async () => {
    if (!deleteDialogState.type || !deleteDialogState.data) return;
    const { type, data } = deleteDialogState;
    const collectionName = `${type}s`;

    try {
        if(type === 'glassPackage') {
            const profileToUpdate = profiles.find(p => p.id === data.profileId);
            if (profileToUpdate) {
                const updatedGlassOptions = profileToUpdate.glassOptions.filter(g => g.id !== data.id);
                await updateDoc(doc(db, "profiles", profileToUpdate.id), { glassOptions: updatedGlassOptions });
                const updatedProfiles = profiles.map(p => p.id === profileToUpdate.id ? {...p, glassOptions: updatedGlassOptions} : p);
                setProfiles(updatedProfiles);
                const newGlassPackages = updatedProfiles.flatMap(p => (p.glassOptions || []).map(g => ({...g, profileName: p.name, profileId: p.id})));
                setGlassPackages(Array.from(new Map(newGlassPackages.map(item => [item.id, item])).values()));
            }
        } else {
            await deleteDoc(doc(db, collectionName, data.id));
            if (type === 'profile') setProfiles(prev => prev.filter(p => p.id !== data.id));
            if (type === 'accessory') setAccessories(prev => prev.filter(a => a.id !== data.id));
        }
        toast({ title: `Veiksmīgi dzēsts!`, description: `${data.name} ir noņemts.` });
    } catch (error) {
        console.error("Error deleting item:", error);
        toast({ variant: 'destructive', title: `Kļūda dzēšot!`, description: `Neizdevās noņemt ierakstu. Kļūda: ${error.message}` });
    }
    setDeleteDialogState({ isOpen: false, type: null, data: null });
  };

  const handleToggleActive = async (item: Profile | Accessory, isActive: boolean) => {
    const collectionName = 'description' in item ? 'profiles' : 'accessories';
    try {
        await updateDoc(doc(db, collectionName, item.id), { active: isActive });
        if (collectionName === 'profiles') {
            setProfiles(prev => prev.map(p => p.id === item.id ? { ...p, active: isActive } : p));
        } else {
            setAccessories(prev => prev.map(a => a.id === item.id ? { ...a, active: isActive } : a));
        }
        toast({ title: "Statuss atjaunināts", description: `${item.name} statuss ir nomainīts uz ${isActive ? 'aktīvs' : 'neaktīvs'}.` });
    } catch (error) {
        console.error("Error toggling active state:", error);
        toast({ variant: 'destructive', title: "Kļūda", description: `Neizdevās atjaunināt statusu. Kļūda: ${error.message}` });
    }
  };

  const handleSettingsSave = async () => {
    try {
        await updateDoc(doc(db, "settings", settings.id), settings);
        toast({ title: "Iestatījumi saglabāti!" });
    } catch (error) {
        console.error("Error saving settings:", error);
        toast({ variant: 'destructive', title: "Kļūda", description: `Neizdevās saglabāt iestatījumus. Kļūda: ${error.message}` });
    }
  };
  
  const columnProps = { onEdit: (item: any) => setDialogState({ isOpen: true, type: item.profileId ? 'glassPackage' : 'basePricePerM2' in item ? 'profile' : 'accessory', data: item }), onDelete: (item: any) => setDeleteDialogState({ isOpen: true, type: item.profileId ? 'glassPackage' : 'basePricePerM2' in item ? 'profile' : 'accessory', data: item }), onToggleActive: handleToggleActive, isAdmin };

  return (
    <>
    <CrudDialog 
        dialogState={dialogState} 
        onClose={() => setDialogState({ isOpen: false, type: null, data: null })} 
        onSave={handleSave}
        profiles={profiles}
    />
    <ConfirmDeleteDialog
        dialogState={deleteDialogState}
        onClose={() => setDeleteDialogState({ isOpen: false, type: null, data: null })}
        onConfirm={handleDelete}
    />
    {!isAdmin && (
        <Alert>
            <Terminal className="h-4 w-4" />
            <AlertTitle>Tikai lasīšanas režīms</AlertTitle>
            <AlertDescription>
                Jums nav administratora tiesību, lai veiktu izmaiņas. Sazinieties ar administratoru, lai iegūtu papildu tiesības.
            </AlertDescription>
        </Alert>
    )}
    <Tabs defaultValue="profiles" className="mt-4">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="profiles">Profili</TabsTrigger>
        <TabsTrigger value="glassPackages">Stikla Paketes</TabsTrigger>
        <TabsTrigger value="accessories">Aprīkojums</TabsTrigger>
        <TabsTrigger value="settings">Iestatījumi</TabsTrigger>
      </TabsList>
      
      <TabsContent value="profiles">
        <DataTable
          columns={getProfileColumns(columnProps)}
          data={profiles}
          title="Profili"
          searchKey="name"
          placeholder="Meklēt profilus..."
          showTypeFilters={false}
          onAddNew={isAdmin ? () => setDialogState({ isOpen: true, type: 'profile', data: null }) : undefined}
          addNewButtonText="Jauns Profils"
        />
      </TabsContent>
      
      <TabsContent value="glassPackages">
        <DataTable
          columns={getGlassPackageColumns(columnProps)}
          data={glassPackages}
          title="Stikla Paketes"
          searchKey="name"
          placeholder="Meklēt stikla paketes..."
          showTypeFilters={false}
          onAddNew={isAdmin ? () => setDialogState({ isOpen: true, type: 'glassPackage', data: null }) : undefined}
          addNewButtonText="Jauna Stikla Pakete"
        />
      </TabsContent>
      
      <TabsContent value="accessories">
        <DataTable
          columns={getAccessoryColumns(columnProps)}
          data={accessories}
          title="Aprīkojums un Pakalpojumi"
          searchKey="name"
          placeholder="Meklēt aprīkojumu..."
          showTypeFilters={false}
          onAddNew={isAdmin ? () => setDialogState({ isOpen: true, type: 'accessory', data: null }) : undefined}
          addNewButtonText="Jauns Aprīkojums"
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
                    <Input id="vat" type="number" value={settings.vatPercent} onChange={e => setSettings(s => ({...s, vatPercent: Number(e.target.value)}))} className="max-w-xs" disabled={!isAdmin} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="currency">Valūta</Label>
                    <Input id="currency" value={settings.currency} onChange={e => setSettings(s => ({...s, currency: e.target.value}))} className="max-w-xs" disabled={!isAdmin} />
                </div>
                <Button onClick={handleSettingsSave} disabled={!isAdmin}>Saglabāt izmaiņas</Button>
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
    </>
  );
};
