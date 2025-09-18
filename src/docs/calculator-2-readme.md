# Window & Door Calculator V2 - Technical Blueprint

## 1. Overview

This document provides a comprehensive technical overview of the "Calculator V2" feature, located at `/app/(app)/calculator-2/page.tsx`. This feature is a dynamic, multi-step quote builder designed for internal sales staff. It allows for the detailed configuration of multiple window/door products, aggregates them into a single quote, and saves the final quote to the database.

It is a significant evolution from the previous calculator, moving from a single-item price estimator to a multi-item quote cart system.

## 2. Core Features

- **Customer-First Workflow**: Users must select or create a customer before starting a quote.
- **Dynamic Configuration**: Product options (Profiles, Colors, Glass Packages, Accessories) are fetched directly from Firestore, ensuring data is always current.
- **Visual Step-by-Step Process**: A 9-step accordion interface guides the user through the configuration process, from construction type to accessories.
- **Dynamic Dimensioning**: The visual preview in the "Izmēri" (Dimensions) step updates to show custom sash dimension inputs based on the selected "Dalijuma veids" (Division Type).
- **Multi-Item Quote Building**: Instead of just calculating a price, the "Pievienot piedāvājumam" (Add to Quote) button adds the configured product as a line item to a summary list.
- **Quote Cart & Summary**: A detailed "Piedāvājuma kopsavilkums" (Quote Summary) section displays all added items, each with its own visual preview, description, quantity control, and pricing.
- **Final Quote Calculation**: The summary includes fields for subtotals, VAT, and discounts to calculate the final price for the entire quote.
- **Firestore Integration**: The final quote, including all its line items and customer details, is saved as a single document in the `quotes` collection.

## 3. Technology & File Structure

- **Framework**: Next.js 14+ with React (Client Component: `"use client"`)
- **Database**: Firebase Firestore
- **UI Components**: ShadCN UI (`Card`, `Accordion`, `Select`, `Input`, etc.)
- **State Management**: React Hooks (`useState`, `useEffect`, `useMemo`)
- **Key Files**:
    - **`src/app/(app)/calculator-2/page.tsx`**: The main component for the calculator.
    - **`src/lib/types.ts`**: Contains all relevant TypeScript type definitions (`Customer`, `Accessory`, etc.).
    - **`src/lib/firebase.ts`**: Firebase configuration and initialization.
    - **`src/app/(app)/product-catalog/page.tsx`**: The admin page for managing the data that feeds the calculator.

## 4. Data Flow & State Management

1.  **Initial Data Fetch**:
    - On component mount, a `useEffect` hook triggers the `fetchData` function.
    - `fetchData` uses `Promise.all` to concurrently fetch data from the following Firestore collections: `profiles`, `customers`, `colors`, `glass-packages`, and `accessories`. It also fetches the main configuration document from `calculator-settings/main-v3`.
    - The fetched data is stored in their respective state variables (e.g., `profiles`, `customers`, `accessories`, `calculatorSettings`).
    - When fetching `accessories`, a default value of `active: true` is applied if the property is missing, ensuring data consistency (`doc.data().active ?? true`).

2.  **User Configuration State (`selections`)**:
    - A single state object, `selections`, holds all the user's choices for the *current* item being configured (profile, color, width, height, etc.).
    - The `handleSelect` function updates this state object. It contains logic to reset dependent selections (e.g., changing "Construction Type" resets "Division Type").

3.  **Quote Items State (`quoteItems`)**:
    - An array state, `quoteItems`, acts as the "shopping cart" for the quote.
    - When the "Pievienot piedāvājumam" button is clicked, the `handleCalculateAndAdd` function is called.
    - This function calculates the price for the item currently in the `selections` state.
    - It then creates a new item object, which includes the calculated price, quantity, a full description, the visual preview URL, and a complete snapshot of the `selections` and `sashDimensionValues` at that moment.
    - This new item is appended to the `quoteItems` array.

4.  **Final Quote Saving**:
    - After adding items, the user can click "Saglabāt piedāvājumu" (Save Quote).
    - The `handleSaveQuote` function compiles all data from `quoteItems`, the selected customer, and the final price into a single object.
    - This object is then saved as a new document in the `quotes` Firestore collection.

## 5. Firestore Collections Used

- **`customers`**: Read to select a customer for the quote.
- **`profiles`**: Read to display profile options (Step 2).
- **`colors`**: Read to display color options (Steps 6 & 7).
- **`glass-packages`**: Read to display glass package options (Step 8).
- **`accessories`**: Read to display accessory options (Step 9).
- **`calculator-settings`**: A single document (`main-v3`) is read to get the configuration for construction types, division types, opening types, and their associated images and dimension inputs.
- **`quotes`**: Written to when the final quote is saved.

---

## 6. Code Implementation Details

### `src/app/(app)/calculator-2/page.tsx` (Main Component)

This is the complete code for the calculator, containing all state management, data fetching, calculation, and rendering logic.

```tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { collection, getDocs, addDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Customer, Color, GlassPackage, Accessory } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, Loader2, UserPlus, Users, AlertCircle, Save, PlusCircle, Trash2 } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddCustomerDialog } from "@/app/(app)/customers/components/add-customer-dialog";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


const initialSelections = {
    customerId: null,
    width: 1200,
    height: 1500,
    windowCount: 1,
    sash1Height: 500,
    accessories: {},
    constructionType: null,
    profile: null,
    division: null,
    openingType: null,
    colorExterior: null,
    colorInterior: null,
    glassPackage: null,
};


export default function Calculator2Page() {
    const router = useRouter();
    const { toast } = useToast();
    const [activeStep, setActiveStep] = useState("step-1");
    const [selections, setSelections] = useState<Record<string, any>>(initialSelections);
    
    const [sashDimensionValues, setSashDimensionValues] = useState<Record<string, number>>({});
    
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [profiles, setProfiles] = useState<any[]>([]);
    const [calculatorSettings, setCalculatorSettings] = useState<any[]>([]);
    const [colors, setColors] = useState<Color[]>([]);
    const [glassPackages, setGlassPackages] = useState<GlassPackage[]>([]);
    const [accessories, setAccessories] = useState<Accessory[]>([]);
    
    const [isAddCustomerOpen, setAddCustomerOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const [quoteItems, setQuoteItems] = useState<any[]>([]);
    const [discount, setDiscount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profilesSnap, customersSnap, calculatorSettingsSnap, colorsSnap, glassPackagesSnap, accessoriesSnap] = await Promise.all([
                    getDocs(collection(db, "profiles")),
                    getDocs(collection(db, "customers")),
                    getDoc(doc(db, "calculator-settings", "main-v3")),
                    getDocs(collection(db, "colors")),
                    getDocs(collection(db, "glass-packages")),
                    getDocs(collection(db, "accessories")),
                ]);

                setProfiles(profilesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                setCustomers(customersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer)));
                setColors(colorsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Color)));
                setGlassPackages(glassPackagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GlassPackage)));
                setAccessories(accessoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), active: doc.data().active ?? true } as Accessory)));

                if (calculatorSettingsSnap.exists()) {
                    setCalculatorSettings(calculatorSettingsSnap.data().settings);
                }

            } catch (error) {
                console.error("Error fetching data: ", error);
                toast({ variant: "destructive", title: "Kļūda ielādējot datus", description: "Datu ielāde no datubāzes neizdevās." });
            }
        };
        fetchData();
    }, [toast]);

    const constructionTypes = useMemo(() => calculatorSettings, [calculatorSettings]);
    const divisionTypes = useMemo(() => selections.constructionType ? calculatorSettings.find(c => c.id === selections.constructionType)?.divisions || [] : [], [selections.constructionType, calculatorSettings]);
    const openingTypes = useMemo(() => selections.division ? divisionTypes.find(d => d.id === selections.division)?.openings || [] : [], [selections.division, divisionTypes]);
    
    const exteriorColors = useMemo(() => colors.filter(c => c.applicability === 'Exterior' || c.applicability === 'Both'), [colors]);
    const interiorColors = useMemo(() => colors.filter(c => c.applicability === 'Interior' || c.applicability === 'Both'), [colors]);

    const selectedDivision = useMemo(() => {
        if (!selections.constructionType || !selections.division) return null;
        const construction = calculatorSettings.find(c => c.id === selections.constructionType);
        return construction?.divisions?.find((d: any) => d.id === selections.division) || null;
    }, [selections.constructionType, selections.division, calculatorSettings]);

    useEffect(() => {
        if (selectedDivision?.inputs) {
            const initialValues: Record<string, number> = {};
            const heightInputs = selectedDivision.inputs.filter((i: any) => i.position === 'right');
            const widthInputs = selectedDivision.inputs.filter((i: any) => i.position === 'bottom');

            heightInputs.forEach((input: any) => {
                initialValues[input.id] = Math.floor(selections.height / (heightInputs.length || 1));
            });
            widthInputs.forEach((input: any) => {
                initialValues[input.id] = Math.floor(selections.width / (widthInputs.length || 1));
            });
            setSashDimensionValues(initialValues);
        }
    }, [selectedDivision, selections.height, selections.width]);


    const handleSelect = (key: string, value: any) => {
        const newSelections = { ...selections, [key]: value };

        if (key === 'constructionType') {
            newSelections.division = null;
            newSelections.openingType = null;
        } else if (key === 'division') {
            newSelections.openingType = null;
            setSelections(prev => ({...prev, sash1Height: Math.floor(prev.height / 2)}));
        }
        setSelections(newSelections);
    };

    const handleAccessoryToggle = (accessoryId: string, isChecked: boolean | 'indeterminate') => {
        setSelections((prev: any) => ({
            ...prev,
            accessories: {
                ...prev.accessories,
                [accessoryId]: isChecked,
            }
        }));
    };
    
    const handleCalculateAndAdd = () => {
        const { profile, width, height, colorExterior, colorInterior, glassPackage, openingType, windowCount, accessories: selectedAccessories } = selections;
        if (!profile || !width || !height || !colorExterior || !colorInterior || !glassPackage || !openingType) {
            toast({ variant: "destructive", title: "Nav veiktas visas atlases", description: "Lūdzu, aizpildiet visus laukus, lai pievienotu preci." });
            return;
        }
    
        const selectedProfile = profiles.find(p => p.id === profile);
        const selectedColorExterior = colors.find(c => c.id === colorExterior);
        const selectedColorInterior = colors.find(c => c.id === colorInterior);
        const selectedGlassPackage = glassPackages.find(g => g.id === glassPackage);
        const selectedOpeningType = openingTypes.find(o => o.id === openingType);
    
        const area = (width / 1000) * (height / 1000);
        const profileCost = area * (selectedProfile?.basePricePerM2 || 0);
        const colorExteriorCost = area * (selectedColorExterior?.price || 0);
        const colorInteriorCost = area * (selectedColorInterior?.price || 0);
        const glassPackageCost = area * (selectedGlassPackage?.price || 0);
        const hardwareCost = selectedOpeningType?.price || 0;

        const accessoriesCost = accessories
            .filter(acc => selectedAccessories[acc.id])
            .reduce((total, acc) => {
                let quantity = 1;
                if (acc.unit === 'm') {
                   quantity = (width / 1000) * 2 + (height / 1000) * 2;
                }
                return total + (acc.pricePerUnit * quantity);
            }, 0);

    
        const singleWindowPrice = profileCost + colorExteriorCost + colorInteriorCost + glassPackageCost + hardwareCost + accessoriesCost;
        const finalPrice = singleWindowPrice * windowCount;
    
        const newItem = {
            id: `item-${Date.now()}`,
            image: openingTypes.find(o => o.id === selections.openingType)?.imageUrl || selectedDivision?.imageUrl || 'https://picsum.photos/seed/placeholder/200/300',
            description: {
                Profils: selectedProfile?.name,
                Stiklojums: selectedGlassPackage?.name,
                'Krāsa no ārpuses': selectedColorExterior?.name,
                'Krāsa no iekšpuses': selectedColorInterior?.name,
            },
            sashDimensions: { ...sashDimensionValues },
            width,
            height,
            quantity: windowCount,
            unitPrice: singleWindowPrice,
            totalPrice: finalPrice,
            fullSelections: { ...selections },
            divisionConfig: { ...selectedDivision }
        };

        setQuoteItems(prev => [...prev, newItem]);
        toast({ title: "Prece pievienota piedāvājumam" });
        // Optionally reset selections for the next item
        // setSelections(initialSelections); 
    };

    const handleDeleteItem = (itemId: string) => {
        setQuoteItems(prev => prev.filter(item => item.id !== itemId));
    }
    
    const handleUpdateItemQuantity = (itemId: string, quantity: number) => {
        setQuoteItems(prev => prev.map(item => {
            if(item.id === itemId && quantity > 0) {
                return { ...item, quantity, totalPrice: item.unitPrice * quantity };
            }
            return item;
        }));
    };

    const quoteSubtotal = useMemo(() => quoteItems.reduce((sum, item) => sum + item.totalPrice, 0), [quoteItems]);
    const quoteTotalWithVat = quoteSubtotal * 1.21;
    const quoteTotalWithDiscount = quoteTotalWithVat - (quoteTotalWithVat * (discount / 100));


    const handleSaveQuote = async () => {
        if (quoteItems.length === 0) return;
        setIsSaving(true);

        try {
            const customerRef = doc(db, "customers", selections.customerId);
            const quoteData = {
                customerId: customerRef,
                customerDetails: customers.find(c => c.id === selections.customerId),
                items: quoteItems.map(item => ({
                    description: `Logs: ${item.description.Profils}`,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    total: item.totalPrice,
                    details: item.fullSelections
                })),
                totalAmount: quoteTotalWithDiscount,
                status: "Draft",
                createdAt: serverTimestamp(),
                quoteNumber: `Q-${Date.now()}`
            };

            await addDoc(collection(db, "quotes"), quoteData);
            
            toast({ title: "Piedāvājums saglabāts!", description: "Jaunais piedāvājums ir veiksmīgi izveidots." });
            router.push("/quotes");

        } catch (error) {
            console.error("Error saving quote: ", error);
            toast({ variant: "destructive", title: "Kļūda saglabājot", description: "Piedāvājuma saglabāšana neizdevās." });
        } finally {
            setIsSaving(false);
        }
    }

    const handleAddCustomer = async (newCustomer: Omit<Customer, 'id' | 'avatar' | 'interactionHistory' | 'revenue' | 'status'>) => {
        const newCustomerData = { ...newCustomer, interactionHistory: [], revenue: 0, status: 'Lead' as const, avatar: '' };
        const docRef = await addDoc(collection(db, "customers"), newCustomerData);
        const newCustomerWithId = { ...newCustomerData, id: docRef.id };
        setCustomers(prev => [...prev, newCustomerWithId]);
        handleSelect('customerId', newCustomerWithId.id);
    };

    const handleDimensionChange = (key: 'width' | 'height', value: number) => {
        const newSelections = { ...selections };
        if (value >= 300) {
            newSelections[key] = value;
            if (key === 'height') {
                const sash1Ratio = selections.sash1Height / selections.height;
                newSelections.sash1Height = Math.round(value * sash1Ratio);
            }
             if (key === 'width') {
                const sash1Ratio = (sashDimensionValues.sash1Width || 0) / selections.width;
                handleSashDimensionChange('sash1Width', Math.round(value * sash1Ratio));
            }
            setSelections(newSelections);
        }
    };

    const handleSashDimensionChange = (inputId: string, value: number) => {
        if (!selectedDivision || !selectedDivision.inputs) return;
    
        const changedInput = selectedDivision.inputs.find((i: any) => i.id === inputId);
        if (!changedInput || !changedInput.editable) return;
    
        const currentPosition = changedInput.position;
        const totalDimension = currentPosition === 'right' ? selections.height : selections.width;
    
        const newValues = { ...sashDimensionValues, [inputId]: value };
    
        const samePositionInputs = selectedDivision.inputs.filter((i: any) => i.position === currentPosition);
        const nonEditableInput = samePositionInputs.find((i: any) => !i.editable);
    
        if (nonEditableInput) {
            const sumOfOtherInputs = samePositionInputs
                .filter(i => i.id !== nonEditableInput.id)
                .reduce((sum, i) => {
                    const val = i.id === inputId ? value : (sashDimensionValues[i.id] || 0);
                    return sum + val;
                }, 0);
    
            const nonEditableValue = totalDimension - sumOfOtherInputs;
            newValues[nonEditableInput.id] = nonEditableValue > 0 ? nonEditableValue : 0;
        }
    
        setSashDimensionValues(newValues);
    };

    const handleSashHeightChange = (value: number) => {
        const totalHeight = selections.height;
        if (value > 0 && value < totalHeight) {
            setSelections(prev => ({...prev, sash1Height: value}));
        }
    }

    const sash2Height = selections.height - (selections.sash1Height || 0);

    const steps = [
        { id: "step-1", title: "1. PVC Konstrukcija" },
        { id: "step-2", title: "2. Profils" },
        { id: "step-3", title: "3. Dalijuma veids" },
        { id: "step-4", title: "4. Vēršanās veids" },
        { id: "step-5", title: "5. Izmēri" },
        { id: "step-6", title: "6. Krāsa no ārpuses" },
        { id: "step-7", title: "7. Krāsa no iekšpuses" },
        { id: "step-8", title: "8. Stiklojums" },
        { id: "step-9", title: "9. Aprīkojums" },
    ];
    
    const rightSideInputs = (selectedDivision?.inputs || []).filter((input: any) => input.position === 'right');
    const bottomSideInputs = (selectedDivision?.inputs || []).filter((input: any) => input.position === 'bottom');

    return (
        <TooltipProvider>
        <div className="grid grid-cols-12 gap-8 items-start">
            <div className="col-span-3 sticky top-24">
                 <Card>
                    <CardHeader><CardTitle>Navigācija</CardTitle></CardHeader>
                    <CardContent><ul className="space-y-1">{steps.map(step => (<li key={step.id}><a href={`#${step.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(step.id)?.scrollIntoView({ behavior: 'smooth' }); }} className={`block py-2 px-4 rounded-md transition-colors ${activeStep === step.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>{step.title}</a></li>))}</ul></CardContent>
                </Card>
            </div>
            <div className="col-span-9 space-y-4">
                {!selections.customerId ? (
                    <Card>
                        <CardHeader><CardTitle>0. Izvēlieties klientu</CardTitle><CardDescription>Izvēlieties klientu no saraksta vai izveidojiet jaunu.</CardDescription></CardHeader>
                        <CardContent><div className="max-w-md mx-auto flex flex-col items-center justify-center h-full gap-6 py-8"><Card className="w-full shadow-none border-dashed"><CardHeader><CardTitle className="flex items-center gap-2"><Users /> Esošais klients</CardTitle></CardHeader><CardContent className="space-y-4"><Label htmlFor="customer-select">Atlasiet klientu</Label><Select onValueChange={(value) => handleSelect('customerId', value)}><SelectTrigger id="customer-select"><SelectValue placeholder="Izvēlieties klientu..." /></SelectTrigger><SelectContent>{customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.email})</SelectItem>)}</SelectContent></Select></CardContent></Card><Separator orientation="horizontal" className="my-4" /><Button variant="outline" onClick={() => setAddCustomerOpen(true)}><UserPlus className="mr-2 h-4 w-4" /> Izveidot jaunu klientu</Button></div></CardContent>
                        <AddCustomerDialog open={isAddCustomerOpen} onOpenChange={setAddCustomerOpen} onCustomerAdded={handleAddCustomer}/>
                    </Card>
                ) : (
                    <>
                    <Accordion type="multiple" className="w-full space-y-4" defaultValue={steps.map(s => s.id)}>
                        <Card id="step-1"><AccordionItem value="step-1" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>1. PVC Konstrukcija</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{constructionTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('constructionType', type.id)} className={`cursor-pointer transition-all ${selections.constructionType === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-2 min-h-[220px]"><div className="relative w-full h-36 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-sm mt-2">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-2"><AccordionItem value="step-2" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>2. Profils</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{profiles.map(profile => (<Card key={profile.id} onClick={() => handleSelect('profile', profile.id)} className={`cursor-pointer transition-all flex flex-col ${selections.profile === profile.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardHeader><CardTitle>{profile.name}</CardTitle></CardHeader><CardContent className="flex-grow flex flex-col items-center gap-4">{profile.imageUrl && <Image src={profile.imageUrl} alt={profile.name} width={150} height={150} className="object-contain"/>}<div className="text-xs text-muted-foreground space-y-1 text-center mt-2 w-full"><p>Iebūves dziļums - {profile.depth} mm</p><p>Kameru skaits - {profile.chambers}</p><p>Blīvgumijas - {profile.seals}</p><p>Furnitūra - {profile.fittings}</p></div></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-3"><AccordionItem value="step-3" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>3. Dalijuma veids</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{divisionTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('division', type.id)} className={`cursor-pointer transition-all ${selections.division === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 min-h-[170px]"><div className="relative w-full h-28 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-xs mt-1">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-4"><AccordionItem value="step-4" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>4. Vēršanās veids</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{openingTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('openingType', type.id)} className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 min-h-[220px]"><div className="relative w-full h-40 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-sm">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        
                        <Card id="step-5"><AccordionItem value="step-5" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>5. Izmēri</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start min-h-[450px]">
                                <div className="space-y-6">
                                    <div><Label htmlFor="width" className="font-semibold">Kopējais platums (mm)</Label><Input id="width" type="number" value={selections.width} onChange={e => handleDimensionChange('width', parseInt(e.target.value))} min={300} max={4000} step={10} className="bg-green-100/50" /><p className="text-xs text-muted-foreground mt-1">Pieejamo izmēru diapazons: 300 mm - 4000 mm</p></div>
                                    <div><Label htmlFor="height" className="font-semibold">Kopējais augstums (mm)</Label><Input id="height" type="number" value={selections.height} onChange={e => handleDimensionChange('height', parseInt(e.target.value))} min={300} max={3000} step={10} className="bg-green-100/50" /><p className="text-xs text-muted-foreground mt-1">Pieejamo izmēru diapazons: 300 mm - 3000 mm</p></div>
                                    <p className="text-sm text-muted-foreground">Ievadītajam augstumam klāt nāk 30mm bieza palodžu līste.</p>
                                    <div><Label htmlFor="windowCount" className="font-semibold">Logu skaits</Label><Input id="windowCount" type="number" value={selections.windowCount} onChange={e => handleSelect('windowCount', parseInt(e.target.value))} min={1} /></div>
                                </div>
                                <div className="relative flex justify-center items-center h-full">
                                    <div className="relative" style={{ width: ['6', '8'].includes(selectedDivision?.id) ? 500 : 300, height: 250 }}>
                                        <div className="absolute top-[-25px] left-1/2 -translate-x-1/2 w-full flex flex-col items-center"><div className="flex justify-between w-full items-center"><div className="border-l border-t h-2 border-gray-600"></div><div className="flex-grow border-t border-dashed border-gray-600"></div><div className="border-r border-t h-2 border-gray-600"></div></div><div className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded -mt-0.5">{selections.width} mm</div></div>
                                        <div className="absolute left-[-35px] top-1/2 -translate-y-1/2 h-full flex items-center"><div className="flex flex-col justify-between h-full items-center"><div className="border-t border-l w-2 border-gray-600"></div><div className="flex-grow border-l border-dashed border-gray-600"></div><div className="border-b border-l w-2 border-gray-600"></div></div><div className="bg-slate-700 text-white text-xs font-semibold py-1 px-1 rounded -ml-0.5" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{selections.height} mm</div></div>
                                        <div className="w-full h-full"><Image src={openingTypes.find(o => o.id === selections.openingType)?.imageUrl || selectedDivision?.imageUrl || 'https://picsum.photos/seed/placeholder/200/300'} alt="Window preview" layout="fill" objectFit="contain" /></div>
                                        <div className="absolute left-full top-0 h-full flex flex-col justify-around">{rightSideInputs.map((input: any, index: number) => (<div key={input.id} className="space-y-1" style={{ position: 'absolute', top: index === 0 ? '0' : 'auto', bottom: index === rightSideInputs.length - 1 ? '0' : 'auto' }}><Label htmlFor={input.id} className="text-xs">{input.label}</Label><Input id={input.id} type="number" value={sashDimensionValues[input.id] || 0} onChange={(e) => handleSashDimensionChange(input.id, parseInt(e.target.value))} min={300} max={selections.height} readOnly={!input.editable} className={`w-20 text-center h-8 ${input.editable ? 'bg-green-100/50' : 'bg-gray-100 border-gray-300'}`} /></div>))}</div>
                                        <div className="absolute top-full left-0 w-full pt-2 grid" style={{ gridTemplateColumns: `repeat(${bottomSideInputs.length}, 1fr)`}}>{bottomSideInputs.map((input: any) => (<div key={input.id} className="space-y-1 text-center"><Label htmlFor={input.id} className="text-xs text-center block">{input.label}</Label><Input id={input.id} type="number" value={sashDimensionValues[input.id] || 0} onChange={(e) => handleSashDimensionChange(input.id, parseInt(e.target.value))} min={300} max={selections.width} readOnly={!input.editable} className={`w-20 text-center h-8 mx-auto ${input.editable ? 'bg-green-100/50' : 'bg-gray-100 border-gray-300'}`} /></div>))}</div>
                                        {selections.division === '2.1' && !selectedDivision?.inputs?.length && (<div className="absolute left-full ml-4 top-0 h-full flex flex-col justify-around"><div className="space-y-1"><Label htmlFor="sash2-height" className="text-xs">Augša</Label><Input id="sash2-height" type="number" value={sash2Height} readOnly className="w-20 text-center h-8 bg-gray-100 border-gray-300 rounded"/></div><div className="space-y-1"><Label htmlFor="sash1-height" className="text-xs">Apakša</Label><Input id="sash1-height" type="number" value={selections.sash1Height} onChange={(e) => handleSashHeightChange(parseInt(e.target.value))} min={300} max={selections.height - 300} className="w-20 text-center h-8 bg-green-100/50" /></div></div>)}
                                    </div>
                                </div>
                            </div>
                        </AccordionContent></AccordionItem></Card>

                        <Card id="step-6"><AccordionItem value="step-6" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>6. Krāsa no ārpuses</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{exteriorColors.map(color => (<Tooltip key={color.id}><TooltipTrigger asChild><Card onClick={() => handleSelect('colorExterior', color.id)} className={`cursor-pointer transition-all ${selections.colorExterior === color.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 h-32">{color.imageUrl ? <Image src={color.imageUrl} alt={color.name} width={50} height={50} className="w-12 h-12 object-cover rounded-md border-2" /> : <div className="w-12 h-12 rounded-md border-2" style={{ backgroundColor: color.colorCode }}></div>}<p className="font-semibold text-center text-xs mt-1">{color.name}</p><p className="text-xs text-muted-foreground">+ {color.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card></TooltipTrigger><TooltipContent>{color.imageUrl && <Image src={color.imageUrl} alt={color.name} width={150} height={150} className="object-cover rounded-md"/>}</TooltipContent></Tooltip>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-7"><AccordionItem value="step-7" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>7. Krāsa no iekšpuses</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{interiorColors.map(color => (<Tooltip key={color.id}><TooltipTrigger asChild><Card onClick={() => handleSelect('colorInterior', color.id)} className={`cursor-pointer transition-all ${selections.colorInterior === color.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 h-32">{color.imageUrl ? <Image src={color.imageUrl} alt={color.name} width={50} height={50} className="w-12 h-12 object-cover rounded-md border-2" /> : <div className="w-12 h-12 rounded-md border-2" style={{ backgroundColor: color.colorCode }}></div>}<p className="font-semibold text-center text-xs mt-1">{color.name}</p><p className="text-xs text-muted-foreground">+ {color.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card></TooltipTrigger><TooltipContent>{color.imageUrl && <Image src={color.imageUrl} alt={color.name} width={150} height={150} className="object-cover rounded-md"/>}</TooltipContent></Tooltip>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-8"><AccordionItem value="step-8" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>8. Stiklojums</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{glassPackages.map(pkg => (<Card key={pkg.id} onClick={() => handleSelect('glassPackage', pkg.id)} className={`cursor-pointer transition-all ${selections.glassPackage === pkg.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-2 h-48">{pkg.imageUrl && <Image src={pkg.imageUrl} alt={pkg.name} width={80} height={100} className="object-contain" />}<p className="font-semibold text-center text-sm mt-2">{pkg.name}</p><p className="text-xs text-muted-foreground text-center">{pkg.description}</p><p className="font-semibold text-sm mt-1">+ {pkg.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-9"><AccordionItem value="step-9" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>9. Aprīkojums</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{accessories.filter(a => a.active).map(acc => (<div key={acc.id} className="flex items-center space-x-4 rounded-md border p-4 hover:bg-muted/50 transition-colors"><Checkbox id={`acc-${acc.id}`} checked={!!selections.accessories[acc.id]} onCheckedChange={(checked) => handleAccessoryToggle(acc.id, checked)} /><div className="flex-grow"><Label htmlFor={`acc-${acc.id}`} className="font-medium cursor-pointer">{acc.name}</Label><p className="text-xs text-muted-foreground">{acc.notes}</p></div><div className="font-semibold text-sm">+ {acc.pricePerUnit.toFixed(2)} €/{acc.unit}</div></div>))}</div></AccordionContent></AccordionItem></Card>
                        
                        <div className="mt-8 space-y-4">
                            <Button size="lg" onClick={handleCalculateAndAdd} className="w-full md:w-auto">
                                <PlusCircle className="mr-2 h-4 w-4" /> 
                                Pievienot piedāvājumam
                            </Button>
                        </div>
                    </Accordion>
                    
                    {quoteItems.length > 0 && (
                        <Card className="mt-8">
                            <CardHeader><CardTitle>Piedāvājuma kopsavilkums</CardTitle></CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-[400px_1fr_100px_100px_100px_50px] items-center gap-4 border-b pb-2 font-semibold text-sm">
                                    <div className="col-span-1">PVC konstrukcija</div>
                                    <div className="col-span-1">Apraksts</div>
                                    <div className="text-center">Skaits</div>
                                    <div className="text-right">Cena</div>
                                    <div className="text-right">Summa</div>
                                    <div></div>
                                </div>
                                {quoteItems.map(item => {
                                    const itemRightInputs = (item.divisionConfig?.inputs || []).filter((i: any) => i.position === 'right');
                                    const itemBottomInputs = (item.divisionConfig?.inputs || []).filter((i: any) => i.position === 'bottom');

                                    return (
                                    <div key={item.id} className="grid grid-cols-[400px_1fr_100px_100px_100px_50px] items-start gap-4 border-b py-4">
                                        <div className="relative w-full h-[300px]">
                                            <div className="absolute top-[-25px] left-1/2 -translate-x-1/2 w-full max-w-[200px] flex flex-col items-center">
                                                <div className="flex justify-between w-full items-center"><div className="border-l border-t h-2 border-gray-600"></div><div className="flex-grow border-t border-dashed border-gray-600"></div><div className="border-r border-t h-2 border-gray-600"></div></div>
                                                <div className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded -mt-0.5">{item.width} mm</div>
                                            </div>
                                            <div className="absolute left-[-35px] top-1/2 -translate-y-1/2 h-full max-h-[250px] flex items-center">
                                                <div className="flex flex-col justify-between h-full items-center"><div className="border-t border-l w-2 border-gray-600"></div><div className="flex-grow border-l border-dashed border-gray-600"></div><div className="border-b border-l w-2 border-gray-600"></div></div>
                                                <div className="bg-slate-700 text-white text-xs font-semibold py-1 px-1 rounded -ml-0.5" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{item.height} mm</div>
                                            </div>
                                            <div className="relative w-full h-full p-8">
                                                <Image src={item.image} alt="Window" layout="fill" className="object-contain" />
                                            </div>
                                            <div className="absolute left-full top-0 h-full flex flex-col justify-around">
                                                {itemRightInputs.map((input: any, index: number) => (
                                                    <div key={input.id} className="space-y-1" style={{ position: 'absolute', top: `${(index / (itemRightInputs.length || 1)) * 100 + 10}%` }}>
                                                        <Label className="text-xs">{input.label}</Label>
                                                        <Input type="number" value={item.sashDimensions[input.id] || 0} readOnly className="w-20 text-center h-8 bg-gray-100 border-gray-300"/>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="absolute top-full left-0 w-full pt-2 grid" style={{ gridTemplateColumns: `repeat(${itemBottomInputs.length || 1}, 1fr)`}}>
                                                 {itemBottomInputs.map((input: any) => (
                                                    <div key={input.id} className="space-y-1 text-center">
                                                        <Label className="text-xs text-center block">{input.label}</Label>
                                                        <Input type="number" value={item.sashDimensions[input.id] || 0} readOnly className="w-20 text-center h-8 mx-auto bg-gray-100 border-gray-300"/>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-semibold">Logs</p>
                                            {Object.entries(item.description).map(([key, value]) => <p key={key} className="text-xs text-muted-foreground">{key}: {value as string}</p>)}
                                        </div>
                                        <div className="flex justify-center items-center h-full"><Input type="number" value={item.quantity} onChange={(e) => handleUpdateItemQuantity(item.id, parseInt(e.target.value))} min={1} className="w-20 h-8 text-center" /></div>
                                        <div className="text-sm text-right">€{item.unitPrice.toFixed(2)}</div>
                                        <div className="text-sm font-semibold text-right">€{item.totalPrice.toFixed(2)}</div>
                                        <div className="flex justify-center items-center h-full"><Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                                    </div>
                                    )}
                                )}

                                <div className="flex justify-end mt-6">
                                    <div className="w-full max-w-sm space-y-2">
                                        <div className="flex justify-between">
                                            <span>Summa bez PVN:</span>
                                            <span>€{quoteSubtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>PVN (21%):</span>
                                            <span>€{(quoteTotalWithVat - quoteSubtotal).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between font-semibold text-lg">
                                            <span>Kopā ar PVN:</span>
                                            <span>€{quoteTotalWithVat.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-2">
                                            <Label htmlFor="discount">Atlaide (%):</Label>
                                            <Input id="discount" type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 h-8"/>
                                        </div>
                                        <div className="flex justify-between font-bold text-xl text-primary pt-2">
                                            <span>Gala summa:</span>
                                            <span>€{quoteTotalWithDiscount.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end mt-6">
                                     <Button onClick={handleSaveQuote} disabled={isSaving || quoteItems.length === 0} size="lg">
                                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} 
                                        Saglabāt piedāvājumu
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    </>
                )}
            </div>
        </div>
        </TooltipProvider>
    );
}
```

### `src/lib/types.ts` (Relevant Type Definitions)

```typescript
export type Customer = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  type: 'Residential' | 'Business';
  status: 'Lead' | 'Active' | 'Closed';
  interactionHistory: {
    date: string;
    type: 'Email' | 'Call' | 'Meeting' | 'Other';
    notes: string;
  }[];
  revenue: number;
};

export type Quote = {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Pending';
  createdAt: string;
  items: {
    description: string;
    quantity: number;
    price: number;
  }[];
  paid?: boolean;
  paidAt?: string;
  invoiceUrl?: string;
};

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

export interface GlassPackage {
    id: string;
    name: string;
    description: string;
    price: number; // Price per m²
    imageUrl?: string;
}
```

### `src/app/(app)/product-catalog/page.tsx` (Data Source Management)

The data for the calculator is managed in the Product Catalog. This file shows how that data is fetched and passed to the client component for CRUD operations.

```tsx
import { db } from "@/lib/firebase";
import { collection, getDocs, query, doc, getDoc } from "firebase/firestore";
import { PageHeader } from "@/components/shared/page-header";
import { CatalogClient } from "./components/client";
import type { Profile, GlassPackage, Accessory, Color } from "./types";

// In a real app, you would get this from your auth solution
const getCurrentUserRole = async () => {
    // This is a placeholder. Replace with your actual user role logic.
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