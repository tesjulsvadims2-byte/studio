
# Debugging Document: Glass Package Save Issue

**To the Specialist:**

I am an AI assistant and have been unable to solve a persistent bug for a user. The user is trying to add a new "Stikla pakete" (Glass Package) in the Product Catalog section of their application.

## The Problem

When the user adds a new Glass Package through the UI:
1. The new item appears correctly in the data table on the Product Catalog page.
2. It remains visible even when switching between tabs within the Product Catalog (e.g., from "Stikla paketes" to "Profili" and back).
3. However, if the user navigates away to a different page (e.g., "Teams" or "Dashboard") and then returns to the Product Catalog, the newly added Glass Package is gone.

This behavior strongly indicates that the item is being added to the React component's local state but is **failing to persist in the Firestore database**.

The functionality for adding "Profili" (Profiles) and "Krāsas" (Colors) works correctly. The "Stikla paketes" (Glass Packages) feature is intended to work in exactly the same way. There is a subtle but critical bug in the Glass Package logic that I have repeatedly failed to identify.

Below are the complete contents of all relevant files for debugging this specific issue.

---

## File: `src/app/product-catalog/types.ts`

```typescript
export interface Profile {
    id: string;
    name: string;
    description: string;
    basePricePerM2: number;
    uw: number;
    depth: number;
    chambers: number;
    seals: number;
    fittings: string;
    imageUrl?: string;
    active?: boolean;
    glassOptions: { id: string; name: string }[]; // Simplified reference
    createdAt: string;
}

export interface GlassPackage {
    id: string;
    name: string;
    description: string;
    price: number; // Price per m²
    imageUrl?: string;
}


export interface Accessory {
    id:string;
    name: string;
    unit: 'm' | 'gab' | 'job';
    pricePerUnit: number;
    vatExempt: boolean;
    notes: string;
    active?: boolean;
}

export interface Color {
    id: string;
    name: string;
    colorCode: string;
    imageUrl?: string;
    price: number;
    applicability: 'Exterior' | 'Interior' | 'Both';
}
```

---

## File: `src/app/(app)/product-catalog/page.tsx`

```tsx
import { db } from "@/lib/firebase";
import { collection, getDocs, query, doc, getDoc } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { CatalogClient } from "./components/client";
import type { Profile, GlassPackage, Accessory, Color } from "./types";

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

    const [profilesSnapshot, accessoriesSnapshot, colorsSnapshot, glassPackagesSnapshot, settingsSnapshot] = await Promise.all([
        getDocs(query(profilesCollection)),
        getDocs(query(accessoriesCollection)),
        getDocs(query(colorsCollection)),
        getDocs(query(glassPackagesCollection)),
        getDoc(settingsDocRef)
    ]);

    const profiles = profilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Profile));
    const accessories = accessoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Accessory));
    const colors = colorsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Color));
    const glassPackages = glassPackagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GlassPackage));
    
    const settings = settingsSnapshot.exists() 
        ? { id: settingsSnapshot.id, ...settingsSnapshot.data() } 
        : { id: 'global', vatPercent: 21, currency: 'EUR' };


    return { profiles, glassPackages, accessories, colors, settings };
}


export default async function ProductCatalogPage() {
  const { profiles, glassPackages, accessories, colors, settings } = await getCatalogData();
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
        isAdmin={isAdmin}
      />
    </div>
  );
}
```

---

## File: `src/app/(app)/product-catalog/components/client.tsx`

```tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
  type ColumnFiltersState,
  getFilteredRowModel,
  type RowSelectionState
} from "@tanstack/react-table";

import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, writeBatch } from "firebase/firestore";
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { db, app } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Trash2 } from "lucide-react";
import { getProfileColumns, getGlassPackageColumns, getAccessoryColumns, getColorColumns } from "./columns";
import type { Profile, GlassPackage, Accessory, Color } from "../types";
import { CrudDialog } from "./crud-dialog";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import Image from "next/image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DataTablePagination } from "@/components/shared/data-table-pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type InputConfig = { id: string; label: string; position: 'right' | 'bottom'; editable: boolean; };
type OpeningType = { id: string; name: string; imageUrl: string; };
type DivisionType = { id: string; name: string; imageUrl: string; openings: OpeningType[]; inputs?: InputConfig[] };
type ConstructionType = { id: string; name: string; imageUrl: string; divisions: DivisionType[]; };

interface CatalogClientProps {
  profiles: Profile[];
  glassPackages: GlassPackage[];
  accessories: Accessory[];
  colors: Color[];
  settings: { vatPercent: number, currency: string, id: string };
  isAdmin: boolean;
}

const storage = getStorage(app);

const initialCalculatorSettings: ConstructionType[] = [
  { id: 'logi', name: 'Logs', imageUrl: '', divisions: [] },
  { id: 'durvis', name: 'Ārdurvis', imageUrl: '', divisions: [] },
  { id: 'bidamas', name: 'Bīdāmās durvis', imageUrl: '', divisions: [] }
];


interface DataTableTabProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  title: string;
  onAdd: () => void;
  isAdmin: boolean;
  onBulkDelete: (selectedIds: string[]) => void;
  searchKey?: string;
}

function DataTableComponent<TData, TValue>({
  columns,
  data,
  title,
  onAdd,
  isAdmin,
  onBulkDelete,
  searchKey = "name",
}: DataTableTabProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            rowSelection,
        },
        getRowId: (row: any) => row.id,
    });
    
    const selectedIds = Object.keys(rowSelection);
    const isDeleteButtonVisible = selectedIds.length > 0;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold">{title}</h3>
                    <Input
                        placeholder="Meklēt pēc nosaukuma..."
                        value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                        table.getColumn(searchKey)?.setFilterValue(event.target.value)
                        }
                        className="h-9 w-full lg:w-64"
                    />
                </div>
                <div className="flex items-center gap-2">
                    {isDeleteButtonVisible && isAdmin && (
                        <Button
                        variant="destructive"
                        onClick={() => {
                            onBulkDelete(selectedIds);
                            setRowSelection({});
                        }}
                        >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Dzēst Atlasītos ({selectedIds.length})
                        </Button>
                    )}
                    {isAdmin && (
                    <Button onClick={onAdd}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Pievienot
                    </Button>
                    )}
                </div>
            </div>
             <div className="rounded-md border">
                <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                        return (
                            <TableHead key={header.id}>
                            {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                )}
                            </TableHead>
                        );
                        })}
                    </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                        <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                        >
                        {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                            {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                            )}
                            </TableCell>
                        ))}
                        </TableRow>
                    ))
                    ) : (
                    <TableRow>
                        <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center"
                        >
                        Nav rezultātu.
                        </TableCell>
                    </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
            <DataTablePagination table={table} />
        </div>
    )
}


export const CatalogClient: React.FC<CatalogClientProps> = ({
  profiles: initialProfiles,
  glassPackages: initialGlassPackages,
  accessories: initialAccessories,
  colors: initialColors,
  settings: initialSettings,
  isAdmin,
}) => {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [glassPackages, setGlassPackages] = useState<GlassPackage[]>(initialGlassPackages);
  const [accessories, setAccessories] = useState<Accessory[]>(initialAccessories);
  const [colors, setColors] = useState<Color[]>(initialColors);
  const [settings, setSettings] = useState(initialSettings);
  
  const [dialogState, setDialogState] = useState<{isOpen: boolean, type: string | null, data: any | null}>({ isOpen: false, type: null, data: null });
  const [deleteDialogState, setDeleteDialogState] = useState<{isOpen: boolean, type: string | null, data: any | null}>({ isOpen: false, type: null, data: null });
  
  const [calculatorSettings, setCalculatorSettings] = useState<ConstructionType[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [editingPath, setEditingPath] = useState<string[] | null>(null);

  const [newInputConfig, setNewInputConfig] = useState<Omit<InputConfig, 'id'>>({ label: '', position: 'right', editable: true });

  const DB_DOC_ID = 'main-v3';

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
    if(isAdmin) fetchSettings();
  }, [isAdmin]);

  const saveCalculatorSettings = async (newSettings: ConstructionType[]) => {
    if(!isAdmin) return;
    setCalculatorSettings(newSettings);
    const docRef = doc(db, 'calculator-settings', DB_DOC_ID);
    await setDoc(docRef, { settings: newSettings });
    toast({ title: 'Saglabāts!', description: 'Kalkulatora iestatījumi atjaunināti.' });
  };

  const handleImageUpload = async (path: string[], file: File, onUploadComplete: (url: string) => void) => {
    if (!file || !isAdmin) return;

    const storagePath = `calculator-images-v3/${path.join('/')}/${file.name}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    toast({ title: "Notiek augšupielāde..." });

    uploadTask.on('state_changed', 
      () => {},
      (error) => toast({ variant: 'destructive', title: 'Augšupielāde neizdevās', description: error.message }),
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then(onUploadComplete);
      }
    );
  };

  const handleCalculatorImageUpdate = (path: string[], url: string) => {
    const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
    let itemToUpdate: any = newSettings.find(c => c.id === path[0]);

    for (let i = 1; i < path.length; i++) {
        if (!itemToUpdate) break;
        if (path[i] === 'divisions') itemToUpdate = itemToUpdate.divisions;
        else if (path[i] === 'openings') itemToUpdate = itemToUpdate.openings;
        else itemToUpdate = Array.isArray(itemToUpdate) ? itemToUpdate.find(d => d.id === path[i]) : null;
    }

    if (itemToUpdate && itemToUpdate.id === path[path.length - 1]) {
        itemToUpdate.imageUrl = url;
    }
    saveCalculatorSettings(newSettings);
  };


  const handleAddItem = async (path: string[]) => {
    if (!newItemName.trim() || !isAdmin) return;
    const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
    const newItem = { id: `${Date.now()}`, name: newItemName, imageUrl: '' };

    if (path.length === 1) { // Add Division
        const cons = newSettings.find(c => c.id === path[0]);
        if(cons) {
            if(!cons.divisions) cons.divisions = [];
            cons.divisions.push({ ...newItem, openings: [], inputs: [] });
        }
    } else if (path.length === 3) { // Add Opening
        const cons = newSettings.find(c => c.id === path[0]);
        const div = cons?.divisions?.find(d => d.id === path[2]);
        if (div) {
            if(!div.openings) div.openings = [];
            div.openings.push(newItem);
        }
    }
    await saveCalculatorSettings(newSettings);
    setNewItemName('');
    setEditingPath(null);
  };

  const handleRemoveItem = async (path: string[]) => {
      if (!isAdmin || !confirm('Vai tiešām vēlaties dzēst šo elementu un visus tā apakšelementus?')) return;
      const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
      if(path.length === 2) { // Remove Division
          const cons = newSettings.find(c => c.id === path[0]);
          if(cons) cons.divisions = cons.divisions.filter(d => d.id !== path[1]);
      } else if (path.length === 4) { // Remove Opening
          const cons = newSettings.find(c => c.id === path[0]);
          const div = cons?.divisions?.find(d => d.id === path[2]);
          if (div && div.openings) div.openings = div.openings.filter(o => o.id !== path[3]);
      }
      await saveCalculatorSettings(newSettings);
  }

  const handleAddInputConfig = (divisionPath: string[]) => {
    if (!newInputConfig.label.trim() || !isAdmin) return;
    const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
    const cons = newSettings.find(c => c.id === divisionPath[0]);
    const div = cons?.divisions?.find(d => d.id === divisionPath[2]);
    if (div) {
        if (!div.inputs) div.inputs = [];
        div.inputs.push({ id: `sash-${Date.now()}`, ...newInputConfig });
    }
    saveCalculatorSettings(newSettings);
    setNewInputConfig({ label: '', position: 'right', editable: true });
    setEditingPath(null);
  };

  const handleRemoveInputConfig = (divisionPath: string[], inputId: string) => {
    if (!isAdmin) return;
    const newSettings = JSON.parse(JSON.stringify(calculatorSettings));
    const cons = newSettings.find(c => c.id === divisionPath[0]);
    const div = cons?.divisions?.find(d => d.id === divisionPath[2]);
    if (div && div.inputs) {
        div.inputs = div.inputs.filter(input => input.id !== inputId);
    }
    saveCalculatorSettings(newSettings);
  };

  const renderInlineForm = (path: string[]) => (
    <div className="p-4 mt-2 border rounded-md bg-slate-50 flex items-center gap-2">
        <Input placeholder="Jauns nosaukums..." value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className="flex-grow"/>
        <Button onClick={() => handleAddItem(path)}>Saglabāt</Button>
        <Button variant="outline" onClick={() => { setEditingPath(null); setNewItemName(''); }}>Atcelt</Button>
    </div>
  );

  const renderInputConfigForm = (divisionPath: string[]) => (
    <div className="p-4 mt-2 border-t space-y-3">
        <h5 className="font-semibold text-sm">Pievienot jaunu izmēru ievadi</h5>
        <div className="flex items-end gap-2">
            <div className="flex-grow space-y-1">
                <Label htmlFor="new-input-label" className="text-xs">Etiķete</Label>
                <Input id="new-input-label" placeholder="Piem., Apakša" value={newInputConfig.label} onChange={(e) => setNewInputConfig(p => ({...p, label: e.target.value}))}/>
            </div>
            <div className="space-y-1">
                <Label htmlFor="new-input-pos" className="text-xs">Pozīcija</Label>
                <Select value={newInputConfig.position} onValueChange={(val: 'right' | 'bottom') => setNewInputConfig(p => ({...p, position: val}))}>
                    <SelectTrigger id="new-input-pos" className="w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="right">Labā</SelectItem>
                        <SelectItem value="bottom">Apakšā</SelectItem>
                    </SelectContent>
                </Select>
            </div>
             <div className="space-y-1">
                <Label htmlFor="new-input-edit" className="text-xs">Rediģējams</Label>
                <Select value={String(newInputConfig.editable)} onValueChange={(val) => setNewInputConfig(p => ({...p, editable: val === 'true'}))}>
                    <SelectTrigger id="new-input-edit" className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="true">Jā</SelectItem>
                        <SelectItem value="false">Nē</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Button onClick={() => handleAddInputConfig(divisionPath)}>Pievienot Ievadi</Button>
            <Button variant="ghost" onClick={() => setEditingPath(null)}>Atcelt</Button>
        </div>
    </div>
  );

  const handleSave = async (type: string, formData: any) => {
    if (!isAdmin) return;
    toast({ title: 'Notiek saglabāšana...', description: 'Lūdzu uzgaidiet.' });

    const { imageFile, ...dataFromForm } = formData;
    const isNew = !dataFromForm.id;
    const docId = isNew ? doc(collection(db, `${type}s`)).id : dataFromForm.id;

    const processSave = async (imageUrl = dataFromForm.imageUrl) => {
        const finalDocData = { ...dataFromForm, id: docId, imageUrl: imageUrl || '' };

        try {
            await setDoc(doc(db, `${type}s`, docId), finalDocData);

            const updateState = (setter: React.Dispatch<React.SetStateAction<any[]>>) => {
                setter(prevItems => {
                    const newItems = isNew 
                        ? [...prevItems, finalDocData] 
                        : prevItems.map(i => i.id === docId ? finalDocData : i);
                    return newItems.sort((a,b) => a.name.localeCompare(b.name));
                });
            };
            
            switch(type) {
                case 'profile':
                    updateState(setProfiles);
                    break;
                case 'glassPackage':
                    updateState(setGlassPackages);
                    break;
                case 'accessory':
                    updateState(setAccessories);
                    break;
                case 'color':
                    updateState(setColors);
                    break;
            }

            toast({ title: 'Veiksmīgi saglabāts!', description: `${finalDocData.name} ir saglabāts.` });
            
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Kļūda', description: `Neizdevās saglabāt ${type}: ${error.message}` });
        }
    };

    if (imageFile && imageFile[0]) {
        const file = imageFile[0];
        const storagePath = `catalog/${type}s/${docId}/${file.name}`;
        const storageRef = ref(storage, storagePath);

        if (dataFromForm.imageUrl && !isNew) {
            try { 
                const oldImageRef = ref(storage, dataFromForm.imageUrl); 
                await deleteObject(oldImageRef); 
            } catch (e) { 
                console.warn("Old image deletion failed, it might not exist", e);
            }
        }
        
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        uploadTask.on('state_changed',
            () => {},
            (error) => toast({ variant: 'destructive', title: 'Augšupielāde neizdevās', description: error.message }),
            async () => {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                await processSave(downloadURL);
            }
        );
    } else {
        await processSave();
    }

    setDialogState({ isOpen: false, type: null, data: null });
  };
  

  const handleDelete = async () => {
    if (!isAdmin || !deleteDialogState.type || !deleteDialogState.data) return;
    const { type, data } = deleteDialogState;
    const collectionName = `${type}s`;
    
    try {
        if (data.imageUrl) {
            try { const imageRef = ref(storage, data.imageUrl); await deleteObject(imageRef); } catch (e) { console.warn("Image deletion failed, it might not exist", e); }
        }
        await deleteDoc(doc(db, collectionName, data.id));

        if (type === 'profile') setProfiles(prev => prev.filter(p => p.id !== data.id));
        else if (type === 'glassPackage') setGlassPackages(prev => prev.filter(g => g.id !== data.id));
        else if (type === 'accessory') setAccessories(prev => prev.filter(a => a.id !== data.id));
        else if (type === 'color') setColors(prev => prev.filter(c => c.id !== data.id));
        

        toast({ title: 'Veiksmīgi dzēsts!', description: `${data.name} ir dzēsts.` });

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Kļūda', description: `Neizdevās dzēst ${type}: ${error.message}` });
    }
    setDeleteDialogState({ isOpen: false, type: null, data: null });
  };

  const handleBulkDelete = async (type: 'profile' | 'glassPackage' | 'accessory' | 'color', selectedIds: string[]) => {
    if (!isAdmin || selectedIds.length === 0) return;

    if (!confirm(`Vai tiešām vēlaties dzēst ${selectedIds.length} atlasītos vienumus?`)) return;
    
    toast({ title: 'Notiek dzēšana...', description: `Tiek dzēsti ${selectedIds.length} vienumi.` });

    try {
        const batch = writeBatch(db);
        const imageDeletePromises: Promise<void>[] = [];
        const collectionName = `${type}s`;
        const items = 
            type === 'profile' ? profiles :
            type === 'glassPackage' ? glassPackages :
            type === 'color' ? colors : 
            accessories;

        selectedIds.forEach(id => {
            const itemToDelete = items.find(p => p.id === id);
            if (itemToDelete?.imageUrl) {
                const imageRef = ref(storage, itemToDelete.imageUrl);
                imageDeletePromises.push(deleteObject(imageRef).catch(e => console.warn(`Image deletion failed for ${id}`, e)));
            }
            batch.delete(doc(db, collectionName, id));
        });
        await Promise.all(imageDeletePromises);
        await batch.commit();
        
        if (type === 'profile') setProfiles(prev => prev.filter(p => !selectedIds.includes(p.id)));
        if (type === 'glassPackage') setGlassPackages(prev => prev.filter(g => !selectedIds.includes(g.id)));
        if (type === 'color') setColors(prev => prev.filter(c => !selectedIds.includes(c.id)));
        if (type === 'accessory') setAccessories(prev => prev.filter(a => !selectedIds.includes(a.id)));

        toast({ title: 'Veiksmīgi dzēsts!', description: `${selectedIds.length} vienumi ir dzēsti.` });

    } catch (error: any) {
        console.error("Bulk delete error:", error);
        toast({ variant: 'destructive', title: 'Kļūda', description: `Neizdevās dzēst vienumus: ${error.message}` });
    }
};

  
  const handleToggleActive = async (item: Profile | Accessory, isActive: boolean) => {
    if (!isAdmin) return;
    const type = 'depth' in item ? 'profile' : 'accessory';
    const collectionName = `${type}s`;
    try {
      await updateDoc(doc(db, collectionName, item.id), { active: isActive });
      toast({ title: 'Statuss atjaunināts', description: `${item.name} statuss ir atjaunināts.` });
      if(type === 'profile') setProfiles(prev => prev.map(p => p.id === item.id ? { ...p, active: isActive } : p));
      else setAccessories(prev => prev.map(a => a.id === item.id ? { ...a, active: isActive } : a));
    } catch (error) {
        toast({ variant: 'destructive', title: 'Kļūda', description: 'Neizdevās atjaunināt statusu.' });
    }
  };

  const handleSettingsSave = async () => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, "settings", settings.id), { vatPercent: settings.vatPercent, currency: settings.currency });
      toast({ title: 'Saglabāts!', description: 'Globālie iestatījumi atjaunināti.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Kļūda', description: 'Neizdevās saglabāt iestatījumus.' });
    }
  };

  const columnProps = (type: 'profile' | 'glassPackage' | 'accessory' | 'color') => ({ 
    onEdit: (item: any) => setDialogState({ isOpen: true, type, data: item }),
    onDelete: (item: any) => setDeleteDialogState({ isOpen: true, type, data: item }),
    onToggleActive: handleToggleActive, 
    isAdmin 
  });
  
  const profileColumns = useMemo(() => getProfileColumns(columnProps('profile')), [profiles, isAdmin]);
  const glassPackageColumns = useMemo(() => getGlassPackageColumns(columnProps('glassPackage')), [glassPackages, isAdmin]);
  const accessoryColumns = useMemo(() => getAccessoryColumns(columnProps('accessory')), [accessories, isAdmin]);
  const colorColumns = useMemo(() => getColorColumns(columnProps('color')), [colors, isAdmin]);


  return (
    <>
      <CrudDialog dialogState={dialogState} onClose={() => setDialogState({ isOpen: false, type: null, data: null })} onSave={handleSave} profiles={profiles}/>
      <ConfirmDeleteDialog dialogState={deleteDialogState} onClose={() => setDeleteDialogState({ isOpen: false, type: null, data: null })} onConfirm={handleDelete}/>
      
      <Tabs defaultValue="profiles" className="mt-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profiles">Profili</TabsTrigger>
          <TabsTrigger value="glassPackages">Stikla Paketes</TabsTrigger>
          <TabsTrigger value="accessories">Aprīkojums</TabsTrigger>
          <TabsTrigger value="colors">Krāsas</TabsTrigger>
          <TabsTrigger value="calculator-images">Kalkulatora Iestatījumi</TabsTrigger>
        </TabsList>
      
        <TabsContent value="profiles">
          <DataTableComponent
            columns={profileColumns} 
            data={profiles} 
            title="Profili" 
            onAdd={() => setDialogState({ isOpen: true, type: 'profile', data: null })} 
            isAdmin={isAdmin} 
            onBulkDelete={(ids) => handleBulkDelete('profile', ids)}
          />
        </TabsContent>
        <TabsContent value="glassPackages">
          <DataTableComponent
            columns={glassPackageColumns} 
            data={glassPackages} 
            title="Stikla Paketes" 
            onAdd={() => setDialogState({ isOpen: true, type: 'glassPackage', data: null })} 
            isAdmin={isAdmin} 
            onBulkDelete={(ids) => handleBulkDelete('glassPackage', ids)}
          />
        </TabsContent>
        <TabsContent value="accessories">
          <DataTableComponent 
            columns={accessoryColumns} 
            data={accessories} 
            title="Aprīkojums" 
            onAdd={() => setDialogState({ isOpen: true, type: 'accessory', data: null })} 
            isAdmin={isAdmin} 
            onBulkDelete={(ids) => handleBulkDelete('accessory', ids)}
          />
        </TabsContent>
         <TabsContent value="colors">
          <DataTableComponent 
            columns={colorColumns} 
            data={colors} 
            title="Krāsas" 
            onAdd={() => setDialogState({ isOpen: true, type: 'color', data: null })} 
            isAdmin={isAdmin} 
            onBulkDelete={(ids) => handleBulkDelete('color', ids)}
          />
        </TabsContent>

        <TabsContent value="calculator-images">
          <Card>
            <CardHeader><CardTitle>Kalkulatora Vizuālā Konfigurācija</CardTitle><CardDescription>Pārvaldiet attēlus un ievades laukus, kas tiek rādīti katrā kalkulatora solī.</CardDescription></CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {calculatorSettings.map((construction) => (
                  <AccordionItem value={`construction-${construction.id}`} key={construction.id}>
                    <AccordionTrigger>{construction.name}</AccordionTrigger>
                    <AccordionContent className="pl-4 space-y-6">
                      <div className="border p-4 rounded-md space-y-2 bg-slate-50/50"><Label className="font-semibold">Konstrukcijas Attēls</Label>{construction.imageUrl && <Image src={construction.imageUrl} alt={construction.name} width={128} height={128} className="object-contain rounded-md border" />}<Input type="file" onChange={(e) => e.target.files && handleImageUpload([construction.id], e.target.files[0], (url) => handleCalculatorImageUpdate([construction.id], url))} disabled={!isAdmin} className="max-w-xs" /></div>
                      <div className="pl-4 space-y-4"><h3 className="text-lg font-semibold">Sadalījumi</h3>
                          {construction.divisions?.map(division => (
                              <Accordion key={division.id} type="single" collapsible className="border p-4 rounded-lg bg-white shadow-sm space-y-4">
                                <AccordionItem value={division.id}>
                                  <AccordionTrigger>
                                      <div className="flex justify-between items-center w-full pr-4">
                                          <p className="font-semibold text-md">{division.name}</p>
                                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleRemoveItem([construction.id, division.id])}} disabled={!isAdmin}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                      </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="space-y-4 pt-4">
                                    <div className="space-y-2"><Label>Sadalījuma Attēls</Label>{division.imageUrl && <Image src={division.imageUrl} alt={division.name} width={128} height={128} className="object-contain rounded-md border" />}<Input type="file" onChange={(e) => e.target.files && handleImageUpload([construction.id, 'divisions', division.id], e.target.files[0], (url) => handleCalculatorImageUpdate([construction.id, 'divisions', division.id], url))} disabled={!isAdmin} className="max-w-xs" /></div>
                                    
                                    {/* Sash Inputs Configuration */}
                                    <div className="border-t pt-4">
                                        <h4 className="font-semibold text-base mb-2">Izmēru Ievades Konfigurācija</h4>
                                        <div className="space-y-2">
                                            {(division.inputs || []).map(input => (
                                                <div key={input.id} className="flex items-center gap-2 p-2 border rounded-md bg-gray-50">
                                                    <span className="font-mono text-xs text-gray-500 flex-1">ID: {input.id}</span>
                                                    <span className="flex-1">Etiķete: <strong>{input.label}</strong></span>
                                                    <span className="flex-1">Pozīcija: <strong>{input.position}</strong></span>
                                                    <span className="flex-1">Rediģējams: <strong>{input.editable ? 'Jā' : 'Nē'}</strong></span>
                                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveInputConfig([construction.id, 'divisions', division.id], input.id)} disabled={!isAdmin}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                                </div>
                                            ))}
                                            {editingPath?.toString() === [construction.id, 'divisions', division.id, 'inputs'].toString() ? renderInputConfigForm([construction.id, 'divisions', division.id]) : <Button variant="outline" size="sm" className="mt-2" onClick={() => { setEditingPath([construction.id, 'divisions', division.id, 'inputs']); setNewInputConfig({label: '', position: 'right', editable: true}); }} disabled={!isAdmin}><PlusCircle className="h-4 w-4 mr-2"/>Pievienot Izmēru Ievadi</Button>}
                                        </div>
                                    </div>
                                    
                                    {/* Openings Configuration */}
                                    <div className="pl-4 space-y-3 border-t pt-4"><h4 className="font-semibold">Vēršanās Tipi</h4>
                                        {division.openings?.map(opening => (
                                            <div key={opening.id} className="flex items-center gap-4 border-b pb-2">
                                                <p className="flex-grow">{opening.name}</p>{opening.imageUrl && <Image src={opening.imageUrl} alt={opening.name} width={80} height={80} className="object-contain rounded-md border" />}
                                                <Input type="file" className="w-48" onChange={(e) => e.target.files && handleImageUpload([construction.id, 'divisions', division.id, 'openings', opening.id], e.target.files[0], (url) => handleCalculatorImageUpdate([construction.id, 'divisions', division.id, 'openings', opening.id], url))} disabled={!isAdmin}/>
                                                <Button variant="ghost" size="icon" onClick={() => handleRemoveItem([construction.id, 'divisions', division.id, opening.id])} disabled={!isAdmin}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                            </div>
                                        ))}
                                        {editingPath?.toString() === [construction.id, 'divisions', division.id].toString() ? renderInlineForm([construction.id, 'divisions', division.id]) : <Button variant="outline" size="sm" className="mt-4" onClick={() => setEditingPath([construction.id, 'divisions', division.id])} disabled={!isAdmin}><PlusCircle className="h-4 w-4 mr-2"/>Pievienot Vēršanās Tipu</Button>}
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              </Accordion>
                          ))}
                          {editingPath?.toString() === [construction.id].toString() ? renderInlineForm([construction.id]) : <Button variant="outline" className="mt-4" onClick={() => setEditingPath([construction.id])} disabled={!isAdmin}><PlusCircle className="h-4 w-4 mr-2"/>Pievienot Sadalījumu</Button>}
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
```

---

## File: `src/app/(app)/product-catalog/components/crud-dialog.tsx`

```tsx
"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { Profile } from "../types";
import Image from "next/image";

const profileSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    basePricePerM2: z.coerce.number().positive("Cenai jābūt pozitīvam skaitlim."),
    uw: z.coerce.number(),
    depth: z.coerce.number(),
    description: z.string().optional(),
    active: z.boolean().default(true),
    imageFile: z.any().optional(),
    chambers: z.coerce.number().optional(),
    seals: z.coerce.number().optional(),
    fittings: z.string().optional(),
    imageUrl: z.string().optional(),
});

const glassPackageSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    description: z.string().optional(),
    price: z.coerce.number().min(0, "Cena nevar būt negatīva."),
    imageFile: z.any().optional(),
    imageUrl: z.string().optional(),
});

const accessorySchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Nosaukumam jābūt vismaz 3 simbolus garam."),
    pricePerUnit: z.coerce.number().positive("Cenai jābūt pozitīvam skaitlim."),
    unit: z.enum(['m', 'gab', 'job']),
    notes: z.string().optional(),
    vatExempt: z.boolean().default(false),
    active: z.boolean().default(true),
});

const colorSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(2, "Nosaukumam jābūt vismaz 2 simbolus garam."),
    price: z.coerce.number().min(0, "Cena nevar būt negatīva."),
    colorCode: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Ievadiet derīgu HEX krāsas kodu (piem., #FFFFFF)."),
    applicability: z.enum(['Exterior', 'Interior', 'Both']),
    imageFile: z.any().optional(),
    imageUrl: z.string().optional(),
});


const getValidationSchema = (type: string | null) => {
    switch (type) {
        case 'profile': return profileSchema;
        case 'glassPackage': return glassPackageSchema;
        case 'accessory': return accessorySchema;
        case 'color': return colorSchema;
        default: return z.object({});
    }
};

interface CrudDialogProps {
  dialogState: { isOpen: boolean; type: 'profile' | 'glassPackage' | 'accessory' | 'color' | null; data: any | null; };
  onClose: () => void;
  onSave: (type: string, data: any) => void;
  profiles: Profile[];
}

export function CrudDialog({ dialogState, onClose, onSave, profiles }: CrudDialogProps) {
  const { isOpen, type, data } = dialogState;
  const isEditing = !!data;

  const form = useForm({
    resolver: zodResolver(getValidationSchema(type)),
    defaultValues: {},
  });

  const imageFile = form.watch('imageFile');

  useEffect(() => {
    if (isOpen) {
        const defaultValues = 
            type === 'profile' ? { name: '', basePricePerM2: 0, uw: 0, depth: 0, description: '', active: true, imageUrl: '', chambers: 0, seals: 0, fittings: '' } :
            type === 'glassPackage' ? { name: '', description: '', price: 0, imageUrl: '' } :
            type === 'accessory' ? { name: '', pricePerUnit: 0, unit: 'gab', notes: '', active: true, vatExempt: false } :
            type === 'color' ? { name: '', price: 0, colorCode: '#FFFFFF', imageUrl: '', applicability: 'Both' } :
            {};

        form.reset(data || defaultValues);
    }
  }, [data, type, form, isOpen]);
  
  const onSubmit = (formData: any) => {
    onSave(type!, formData);
  };
  
  if (!isOpen || !type) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Rediģēt' : 'Pievienot jaunu'} {type}</DialogTitle>
          <DialogDescription>
            Aizpildiet informāciju zemāk.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {type === 'profile' && (
              <>
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="basePricePerM2" render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="uw" render={({ field }) => (<FormItem><FormLabel>Uw (W/m²K)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="depth" render={({ field }) => (<FormItem><FormLabel>Dziļums (mm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                   <FormField control={form.control} name="chambers" render={({ field }) => (<FormItem><FormLabel>Kameru skaits</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="seals" render={({ field }) => (<FormItem><FormLabel>Blīvējumu skaits</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="fittings" render={({ field }) => (<FormItem><FormLabel>Furnitūra</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Apraksts</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                
                 <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Profile preview" 
                            width={100} height={100} 
                            className="object-contain rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>

                <FormField control={form.control} name="active" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm"><div className="space-y-0.5"><FormLabel>Aktīvs</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
              </>
            )}
            {type === 'glassPackage' && (
              <>
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Apraksts</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="price" render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />

                <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Glass package preview" 
                            width={100} height={100} 
                            className="object-contain rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>
              </>
            )}
            {type === 'accessory' && (
              <>
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="pricePerUnit" render={({ field }) => (<FormItem><FormLabel>Cena par vienību (€)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="unit" render={({ field }) => (<FormItem><FormLabel>Mērvienība</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="m">m</SelectItem><SelectItem value="gab">gab</SelectItem><SelectItem value="job">job</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                </div>
                <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Piezīmes</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="flex gap-4">
                    <FormField control={form.control} name="active" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Aktīvs</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                    <FormField control={form.control} name="vatExempt" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Atbrīvots no PVN</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                </div>
              </>
            )}
             {type === 'color' && (
              <>
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nosaukums</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="price" render={({ field }) => (<FormItem><FormLabel>Cena (€/m²)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="colorCode" render={({ field }) => (<FormItem><FormLabel>Krāsas kods (HEX)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                 <FormField
                  control={form.control}
                  name="applicability"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pielietojums</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Izvēlieties pielietojumu" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Both">Abām pusēm</SelectItem>
                          <SelectItem value="Exterior">Ārpusei</SelectItem>
                          <SelectItem value="Interior">Iekšpusei</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormItem>
                  <FormLabel>Attēls</FormLabel>
                   {(data?.imageUrl || (imageFile && imageFile[0])) && (
                        <div className="my-2">
                           <Image 
                            src={imageFile && imageFile[0] ? URL.createObjectURL(imageFile[0]) : data.imageUrl} 
                            alt="Color preview" 
                            width={100} height={100} 
                            className="object-cover rounded-md border" />
                        </div>
                    )}
                  <FormControl>
                     <Input type="file" accept="image/*" {...form.register('imageFile')} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.imageFile?.message as React.ReactNode}</FormMessage>
                </FormItem>
              </>
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Atcelt</Button>
              <Button type="submit">Saglabāt</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
```

---

## File: `src/app/(app)/product-catalog/components/columns.tsx`

```tsx
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Profile, GlassPackage, Accessory, Color } from "../types";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
  }).format(amount);

interface ColumnProps<T> {
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onToggleActive?: (item: T, isActive: boolean) => void;
  isAdmin: boolean;
}

// Columns for Profiles
export const getProfileColumns = ({ onEdit, onDelete, onToggleActive, isAdmin }: ColumnProps<Profile>): ColumnDef<Profile>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "imageUrl",
    header: "Attēls",
    cell: ({ row }) => (
      row.original.imageUrl ? 
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-cover rounded-md" /> :
      <div className="h-10 w-10 bg-gray-200 rounded-md" />
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "description",
    header: "Apraksts",
  },
  {
    accessorKey: "basePricePerM2",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.getValue("basePricePerM2")),
  },
  {
    accessorKey: "uw",
    header: "Uw (W/m²K)",
  },
  {
    accessorKey: "depth",
    header: "Iebūves dziļums",
  },
  {
    accessorKey: "chambers",
    header: "Kameru skaits",
  },
    {
    accessorKey: "seals",
    header: "Blīvējumu skaits",
  },
  {
    accessorKey: "fittings",
    header: "Furnitūra",
  },
  {
    accessorKey: "active",
    header: "Aktīvs",
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive!(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

// Columns for GlassPackages
export const getGlassPackageColumns = ({ onEdit, onDelete, isAdmin }: ColumnProps<GlassPackage>): ColumnDef<GlassPackage>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "imageUrl",
    header: "Attēls",
    cell: ({ row }) => (
      row.original.imageUrl ? 
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-contain rounded-md" /> :
      <div className="h-10 w-10 bg-gray-200 rounded-md" />
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "description",
    header: "Apraksts",
  },
  {
    accessorKey: "price",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.original.price),
  },
   {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

// Columns for Accessories
export const getAccessoryColumns = ({ onEdit, onDelete, onToggleActive, isAdmin }: ColumnProps<Accessory>): ColumnDef<Accessory>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "pricePerUnit",
    header: "Cena par vienību",
    cell: ({ row }) => formatCurrency(row.getValue("pricePerUnit")),
  },
  {
    accessorKey: "unit",
    header: "Mērvienība",
  },
    {
    accessorKey: "active",
    header: "Aktīvs",
    cell: ({ row }) => <Switch checked={row.original.active} onCheckedChange={(checked) => onToggleActive!(row.original, checked)} disabled={!isAdmin} aria-label="Toggle active state" />
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];


// Columns for Colors
export const getColorColumns = ({ onEdit, onDelete, isAdmin }: ColumnProps<Color>): ColumnDef<Color>[] => [
    {
        id: "select",
        header: ({ table }) => ( <Checkbox checked={ table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate") } onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" /> ),
        cell: ({ row }) => ( <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" /> ),
        enableSorting: false,
        enableHiding: false,
    },
  {
    accessorKey: "imageUrl",
    header: "Attēls",
    cell: ({ row }) => (
      row.original.imageUrl ? 
      <Image src={row.original.imageUrl} alt={row.original.name} width={40} height={40} className="h-10 w-10 object-cover rounded-md" /> :
      <div className="h-10 w-10 rounded-md" style={{ backgroundColor: row.original.colorCode }} />
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => ( <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}> Nosaukums <ArrowUpDown className="ml-2 h-4 w-4" /> </Button> ),
  },
  {
    accessorKey: "price",
    header: "Cena (€/m²)",
    cell: ({ row }) => formatCurrency(row.getValue("price")),
  },
  {
    accessorKey: "applicability",
    header: "Pielietojums",
    cell: ({ row }) => {
        const applicability = row.original.applicability;
        let text: string;
        switch(applicability) {
            case 'Exterior': text = 'Ārpusei'; break;
            case 'Interior': text = 'Iekšpusei'; break;
            case 'Both': text = 'Abām pusēm'; break;
            default: text = 'Nenorādīts';
        }
        return <Badge variant="outline">{text}</Badge>;
    },
  },
  {
    accessorKey: "colorCode",
    header: "Krāsas kods",
    cell: ({ row }) => (
        <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full border" style={{ backgroundColor: row.original.colorCode }} />
            <span>{row.original.colorCode}</span>
        </div>
    )
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={!isAdmin}> <span className="sr-only">Atvērt izvēlni</span> <MoreHorizontal className="h-4 w-4" /> </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Darbības</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Rediģēt</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={() => onDelete(row.original)}><Trash2 className="mr-2 h-4 w-4" /> Dzēst</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
```