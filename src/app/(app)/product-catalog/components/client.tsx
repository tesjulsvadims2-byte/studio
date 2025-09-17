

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
  
    const { imageFile, ...data } = formData;
    const isNew = !data.id;
    const docId = isNew ? doc(collection(db, `${type}s`)).id : data.id;
    const isEditing = !!data.id;
  
    const processSave = async (imageUrl = data.imageUrl) => {
      const collectionName = `${type}s`;
      let docData: any = { ...data, imageUrl, id: docId };
      
      try {
        if (type === 'glassPackage') {
          const { profileId, ...glassPackageData } = docData;
          if (!profileId) throw new Error("Profile ID is missing for glass package.");
          
          const profileRef = doc(db, 'profiles', profileId);
          const profileSnap = await getDoc(profileRef);
          
          if (profileSnap.exists()) {
            const profileData = profileSnap.data() as Profile;
            const existingOptions = profileData.glassOptions || [];
            let newOptions;
            if (isEditing) {
                newOptions = existingOptions.map((opt: any) => opt.id === glassPackageData.id ? glassPackageData : opt);
            } else {
                glassPackageData.id = doc(collection(db, 'profiles')).id; // Generate a unique ID
                newOptions = [...existingOptions, glassPackageData];
            }
            
            await updateDoc(profileRef, { glassOptions: newOptions });

            const updatedProfiles = profiles.map(p => p.id === profileId ? {...p, glassOptions: newOptions} : p);
            setProfiles(updatedProfiles);
            
            const newGlassPackages = updatedProfiles.flatMap(p => (p.glassOptions || []).map(g => ({...g, profileName: p.name, profileId: p.id})));
            setGlassPackages(newGlassPackages);
          }
        } else {
          await setDoc(doc(db, collectionName, docId), docData, { merge: true });
          const updateState = (setter: any, items: any[]) => {
            const newItems = isNew ? [...items, docData] : items.map(i => i.id === docData.id ? docData : i);
            return newItems.sort((a,b) => a.name.localeCompare(b.name));
          }
          if (type === 'profile') setProfiles(prev => updateState(setProfiles, prev));
          else if (type === 'accessory') setAccessories(prev => updateState(setAccessories, prev));
          else if (type === 'color') setColors(prev => updateState(setColors, prev));
        }
  
        toast({ title: 'Veiksmīgi saglabāts!', description: `${type} ir saglabāts.` });
        
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'Kļūda', description: `Neizdevās saglabāt ${type}: ${error.message}` });
      }
    };
  
    if (imageFile && imageFile[0]) {
      const file = imageFile[0];
      const storagePath = `catalog/${type}s/${docId}/${file.name}`;
      const storageRef = ref(storage, storagePath);
  
      if (data.imageUrl && isEditing) {
        try { 
          const oldImageRef = ref(storage, data.imageUrl); 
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
        if (type === 'glassPackage') {
            const profileRef = doc(db, 'profiles', data.profileId);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
                const profileData = profileSnap.data() as Profile;
                const newOptions = (profileData.glassOptions || []).filter((opt: any) => opt.id !== data.id);
                await updateDoc(profileRef, { glassOptions: newOptions });
                
                const updatedProfiles = profiles.map(p => p.id === data.profileId ? {...p, glassOptions: newOptions} : p);
                setProfiles(updatedProfiles);
                setGlassPackages(prev => prev.filter(p => p.id !== data.id));
            }
        } else {
            if (data.imageUrl) {
                try { const imageRef = ref(storage, data.imageUrl); await deleteObject(imageRef); } catch (e) { console.warn("Image deletion failed, it might not exist", e); }
            }
            await deleteDoc(doc(db, collectionName, data.id));

            if (type === 'profile') setProfiles(prev => prev.filter(p => p.id !== data.id));
            else if (type === 'accessory') setAccessories(prev => prev.filter(a => a.id !== data.id));
            else if (type === 'color') setColors(prev => prev.filter(c => c.id !== data.id));
        }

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
        if (type === 'profile' || type === 'color') {
            const batch = writeBatch(db);
            const imageDeletePromises: Promise<void>[] = [];
            const items = type === 'profile' ? profiles : colors;
            const collectionName = `${type}s`;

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
            if (type === 'color') setColors(prev => prev.filter(c => !selectedIds.includes(c.id)));

        } else if (type === 'accessory') {
            const batch = writeBatch(db);
            selectedIds.forEach(id => {
                batch.delete(doc(db, 'accessories', id));
            });
            await batch.commit();
            setAccessories(prev => prev.filter(a => !selectedIds.includes(a.id)));

        } else if (type === 'glassPackage') {
            const updates = new Map<string, any[]>();
            
            selectedIds.forEach(id => {
                const pkg = glassPackages.find(g => g.id === id);
                if (pkg && pkg.profileId) {
                    if (!updates.has(pkg.profileId)) {
                        const profile = profiles.find(p => p.id === pkg.profileId);
                        updates.set(pkg.profileId, profile?.glassOptions || []);
                    }
                    const newOptions = updates.get(pkg.profileId)!.filter(opt => opt.id !== id);
                    updates.set(pkg.profileId, newOptions);
                }
            });

            const batch = writeBatch(db);
            updates.forEach((options, profileId) => {
                const profileRef = doc(db, 'profiles', profileId);
                batch.update(profileRef, { glassOptions: options });
            });
            await batch.commit();

            const updatedProfiles = profiles.map(p => updates.has(p.id) ? { ...p, glassOptions: updates.get(p.id) } : p);
            setProfiles(updatedProfiles);
            setGlassPackages(prev => prev.filter(g => !selectedIds.includes(g.id)));
        }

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

    
