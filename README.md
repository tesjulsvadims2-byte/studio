
# Debugging Document: Empty "Aprīkojums" Step in New Calculator

**To the Specialist:**

I am an AI assistant and have been unable to solve a persistent bug for a user. The user is reporting that the "Aprīkojums" (Accessories) step in the new calculator page (`/app/(app)/calculator-2/page.tsx`) is empty, despite accessories existing in the Firestore database and being manageable in the Product Catalog.

## The Problem

1.  The "Aprīkojums" (Step 9) in the new calculator at `/app/(app)/calculator-2/page.tsx` is supposed to display a checklist of available accessories fetched from the `accessories` collection in Firestore.
2.  Currently, this step is completely blank. It does not show any accessories, even though they are successfully fetched and used elsewhere in the application (e.g., in the Product Catalog admin page).
3.  The goal is for all `active` accessories from the database to appear as selectable checkboxes in this step.

I have made several incorrect attempts to fix this, and the user is understandably frustrated. There is a bug in the data fetching or rendering logic within `src/app/(app)/calculator-2/page.tsx` that I cannot identify.

Below are the complete contents of all relevant files for debugging this specific issue.

---

## File: `src/app/(app)/calculator-2/page.tsx` (The component with the bug)

```tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { collection, getDocs, addDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Customer, Color, GlassPackage, Accessory } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, Loader2, UserPlus, Users, AlertCircle, Save } from "lucide-react";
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

export default function Calculator2Page() {
    const router = useRouter();
    const { toast } = useToast();
    const [activeStep, setActiveStep] = useState("step-1");
    const [selections, setSelections] = useState<Record<string, any>>({ 
        customerId: null, width: 1200, height: 1500, windowCount: 1, sash1Height: 500, accessories: {},
    });
    
    // Add state for sash dimension values
    const [sashDimensionValues, setSashDimensionValues] = useState<Record<string, number>>({});
    
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [profiles, setProfiles] = useState<any[]>([]);
    const [calculatorSettings, setCalculatorSettings] = useState<any[]>([]);
    const [colors, setColors] = useState<Color[]>([]);
    const [glassPackages, setGlassPackages] = useState<GlassPackage[]>([]);
    const [accessories, setAccessories] = useState<Accessory[]>([]);
    
    const [isAddCustomerOpen, setAddCustomerOpen] = useState(false);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [totalPrice, setTotalPrice] = useState<number | null>(null);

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
                setAccessories(accessoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Accessory)));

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

    // Initialize sash dimension values when division changes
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
        setTotalPrice(null);
        const newSelections = { ...selections, [key]: value };

        if (key === 'constructionType') {
            newSelections.division = null;
            newSelections.openingType = null;
        } else if (key === 'division') {
            newSelections.openingType = null;
            // Reset sash dimensions when division changes
            setSelections(prev => ({...prev, sash1Height: Math.floor(prev.height / 2)}));
        }
        setSelections(newSelections);
    };

    const handleAccessoryToggle = (accessoryId: string, isChecked: boolean | 'indeterminate') => {
        setTotalPrice(null);
        setSelections((prev: any) => ({
            ...prev,
            accessories: {
                ...prev.accessories,
                [accessoryId]: isChecked,
            }
        }));
    };
    
    const handleCalculatePrice = () => {
        setIsCalculating(true);
        setTotalPrice(null);
    
        const { profile, width, height, colorExterior, colorInterior, glassPackage, openingType, windowCount, accessories: selectedAccessories } = selections;
        if (!profile || !width || !height || !colorExterior || !colorInterior || !glassPackage || !openingType) {
            toast({ variant: "destructive", title: "Nav veiktas visas atlases", description: "Lūdzu, aizpildiet visus laukus, lai aprēķinātu cenu." });
            setIsCalculating(false);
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
                   // For simplicity, let's use perimeter for 'm' unit. This can be refined.
                   quantity = (width / 1000) * 2 + (height / 1000) * 2;
                }
                return total + (acc.pricePerUnit * quantity);
            }, 0);

    
        const singleWindowPrice = profileCost + colorExteriorCost + colorInteriorCost + glassPackageCost + hardwareCost + accessoriesCost;
        const finalPrice = singleWindowPrice * windowCount;
    
        setTimeout(() => {
            setTotalPrice(finalPrice);
            setIsCalculating(false);
        }, 500);
    };

    const handleSaveQuote = async () => {
        if (totalPrice === null) return;
        setIsSaving(true);

        try {
            const customerRef = doc(db, "customers", selections.customerId);
            const quoteData = {
                customerId: customerRef,
                customerDetails: customers.find(c => c.id === selections.customerId),
                items: [{
                    description: "Jauns logs (saskaņā ar kalkulatora specifikāciju)",
                    quantity: selections.windowCount,
                    unitPrice: totalPrice / selections.windowCount,
                    total: totalPrice,
                    details: { ...selections, sashDimensionValues, calculationTimestamp: serverTimestamp() }
                }],
                totalAmount: totalPrice,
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

    // Calculate derived dimensions for the hardcoded case (keep for backward compatibility)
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
                    <Accordion type="multiple" className="w-full space-y-4" defaultValue={steps.map(s => s.id)}>
                        <Card id="step-1"><AccordionItem value="step-1" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>1. PVC Konstrukcija</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{constructionTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('constructionType', type.id)} className={`cursor-pointer transition-all ${selections.constructionType === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-2 min-h-[220px]"><div className="relative w-full h-36 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-sm mt-2">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-2"><AccordionItem value="step-2" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>2. Profils</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{profiles.map(profile => (<Card key={profile.id} onClick={() => handleSelect('profile', profile.id)} className={`cursor-pointer transition-all flex flex-col ${selections.profile === profile.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardHeader><CardTitle>{profile.name}</CardTitle></CardHeader><CardContent className="flex-grow flex flex-col items-center gap-4">{profile.imageUrl && <Image src={profile.imageUrl} alt={profile.name} width={150} height={150} className="object-contain"/>}<div className="text-xs text-muted-foreground space-y-1 text-center mt-2 w-full"><p>Iebūves dziļums - {profile.depth} mm</p><p>Kameru skaits - {profile.chambers}</p><p>Blīvgumijas - {profile.seals}</p><p>Furnitūra - {profile.fittings}</p></div></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-3"><AccordionItem value="step-3" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>3. Dalījuma veids</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{divisionTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('division', type.id)} className={`cursor-pointer transition-all ${selections.division === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 min-h-[170px]"><div className="relative w-full h-28 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-xs mt-1">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-4"><AccordionItem value="step-4" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>4. Vēršanās veids</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{openingTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('openingType', type.id)} className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 min-h-[220px]"><div className="relative w-full h-40 flex-shrink-0">{type.imageUrl && <Image src={type.imageUrl} alt={type.name} layout="fill" className="object-contain" />}</div><p className="font-semibold text-center text-sm">{type.name}</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        
                        <Card id="step-5"><AccordionItem value="step-5" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>5. Izmēri</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start min-h-[450px]">
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="width" className="font-semibold">Kopējais platums (mm)</Label>
                                        <Input id="width" type="number" value={selections.width} onChange={e => handleDimensionChange('width', parseInt(e.target.value))} min={300} max={4000} step={10} className="bg-green-100/50" />
                                        <p className="text-xs text-muted-foreground mt-1">Pieejamo izmēru diapazons: 300 mm - 4000 mm</p>
                                    </div>
                                    <div>
                                        <Label htmlFor="height" className="font-semibold">Kopējais augstums (mm)</Label>
                                        <Input id="height" type="number" value={selections.height} onChange={e => handleDimensionChange('height', parseInt(e.target.value))} min={300} max={3000} step={10} className="bg-green-100/50" />
                                        <p className="text-xs text-muted-foreground mt-1">Pieejamo izmēru diapazons: 300 mm - 3000 mm</p>
                                    </div>
                                    <p className="text-sm text-muted-foreground">Ievadītajam augstumam klāt nāk 30mm bieza palodžu līste.</p>
                                    <div>
                                        <Label htmlFor="windowCount" className="font-semibold">Logu skaits</Label>
                                        <Input id="windowCount" type="number" value={selections.windowCount} onChange={e => handleSelect('windowCount', parseInt(e.target.value))} min={1} />
                                    </div>
                                </div>
                                <div className="relative flex justify-center items-center h-full">
                                    <div 
                                        className="relative"
                                        style={{ 
                                            width: ['6', '8'].includes(selectedDivision?.id) ? 500 : 300, 
                                            height: 250 
                                        }}
                                    >
                                        {/* Width Indicator */}
                                        <div className="absolute top-[-25px] left-1/2 -translate-x-1/2 w-full flex flex-col items-center">
                                            <div className="flex justify-between w-full items-center"><div className="border-l border-t h-2 border-gray-600"></div><div className="flex-grow border-t border-dashed border-gray-600"></div><div className="border-r border-t h-2 border-gray-600"></div></div>
                                            <div className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded -mt-0.5">{selections.width} mm</div>
                                        </div>
                                        {/* Height Indicator */}
                                        <div className="absolute left-[-35px] top-1/2 -translate-y-1/2 h-full flex items-center">
                                            <div className="flex flex-col justify-between h-full items-center"><div className="border-t border-l w-2 border-gray-600"></div><div className="flex-grow border-l border-dashed border-gray-600"></div><div className="border-b border-l w-2 border-gray-600"></div></div>
                                            <div className="bg-slate-700 text-white text-xs font-semibold py-1 px-1 rounded -ml-0.5" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{selections.height} mm</div>
                                        </div>
                                        {/* Window Image */}
                                        <div className="w-full h-full">
                                            <Image src={openingTypes.find(o => o.id === selections.openingType)?.imageUrl || selectedDivision?.imageUrl || 'https://picsum.photos/seed/placeholder/200/300'} alt="Window preview" layout="fill" objectFit="contain" />
                                        </div>

                                        <div className="absolute left-full top-0 h-full flex flex-col justify-around">
                                            {rightSideInputs.map((input: any, index: number) => (
                                                <div key={input.id} className="space-y-1" style={{ position: 'absolute', top: index === 0 ? '0' : 'auto', bottom: index === rightSideInputs.length - 1 ? '0' : 'auto' }}>
                                                    <Label htmlFor={input.id} className="text-xs">{input.label}</Label>
                                                    <Input
                                                        id={input.id}
                                                        type="number"
                                                        value={sashDimensionValues[input.id] || 0}
                                                        onChange={(e) => handleSashDimensionChange(input.id, parseInt(e.target.value))}
                                                        min={300}
                                                        max={selections.height}
                                                        readOnly={!input.editable}
                                                        className={`w-20 text-center h-8 ${input.editable ? 'bg-green-100/50' : 'bg-gray-100 border-gray-300'}`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                        
                                        <div 
                                          className="absolute top-full left-0 w-full pt-2 grid"
                                          style={{ gridTemplateColumns: `repeat(${bottomSideInputs.length}, 1fr)`}}
                                        >
                                             {bottomSideInputs.map((input: any) => (
                                                <div key={input.id} className="space-y-1 text-center">
                                                    <Label htmlFor={input.id} className="text-xs text-center block">{input.label}</Label>
                                                    <Input
                                                        id={input.id}
                                                        type="number"
                                                        value={sashDimensionValues[input.id] || 0}
                                                        onChange={(e) => handleSashDimensionChange(input.id, parseInt(e.target.value))}
                                                        min={300}
                                                        max={selections.width}
                                                        readOnly={!input.editable}
                                                        className={`w-20 text-center h-8 mx-auto ${input.editable ? 'bg-green-100/50' : 'bg-gray-100 border-gray-300'}`}
                                                    />
                                                </div>
                                            ))}
                                        </div>


                                        {/* Keep the hardcoded case for backward compatibility */}
                                        {selections.division === '2.1' && !selectedDivision?.inputs?.length && (
                                        <div className="absolute left-full ml-4 top-0 h-full flex flex-col justify-around">
                                            <div className="space-y-1">
                                            <Label htmlFor="sash2-height" className="text-xs">Augša</Label>
                                            <Input
                                                id="sash2-height"
                                                type="number"
                                                value={sash2Height}
                                                readOnly
                                                className="w-20 text-center h-8 bg-gray-100 border-gray-300 rounded"
                                            />
                                            </div>
                                            <div className="space-y-1">
                                            <Label htmlFor="sash1-height" className="text-xs">Apakša</Label>
                                            <Input
                                                id="sash1-height"
                                                type="number"
                                                value={selections.sash1Height}
                                                onChange={(e) => handleSashHeightChange(parseInt(e.target.value))}
                                                min={300}
                                                max={selections.height - 300}
                                                className="w-20 text-center h-8 bg-green-100/50"
                                            />
                                            </div>
                                        </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </AccordionContent></AccordionItem></Card>

                        <Card id="step-6"><AccordionItem value="step-6" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>6. Krāsa no ārpuses</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{exteriorColors.map(color => (<Tooltip key={color.id}><TooltipTrigger asChild><Card onClick={() => handleSelect('colorExterior', color.id)} className={`cursor-pointer transition-all ${selections.colorExterior === color.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 h-32">{color.imageUrl ? <Image src={color.imageUrl} alt={color.name} width={50} height={50} className="w-12 h-12 object-cover rounded-md border-2" /> : <div className="w-12 h-12 rounded-md border-2" style={{ backgroundColor: color.colorCode }}></div>}<p className="font-semibold text-center text-xs mt-1">{color.name}</p><p className="text-xs text-muted-foreground">+ {color.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card></TooltipTrigger><TooltipContent>{color.imageUrl && <Image src={color.imageUrl} alt={color.name} width={150} height={150} className="object-cover rounded-md"/>}</TooltipContent></Tooltip>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-7"><AccordionItem value="step-7" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>7. Krāsa no iekšpuses</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{interiorColors.map(color => (<Tooltip key={color.id}><TooltipTrigger asChild><Card onClick={() => handleSelect('colorInterior', color.id)} className={`cursor-pointer transition-all ${selections.colorInterior === color.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-2 flex flex-col items-center justify-center gap-2 h-32">{color.imageUrl ? <Image src={color.imageUrl} alt={color.name} width={50} height={50} className="w-12 h-12 object-cover rounded-md border-2" /> : <div className="w-12 h-12 rounded-md border-2" style={{ backgroundColor: color.colorCode }}></div>}<p className="font-semibold text-center text-xs mt-1">{color.name}</p><p className="text-xs text-muted-foreground">+ {color.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card></TooltipTrigger><TooltipContent>{color.imageUrl && <Image src={color.imageUrl} alt={color.name} width={150} height={150} className="object-cover rounded-md"/>}</TooltipContent></Tooltip>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-8"><AccordionItem value="step-8" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>8. Stiklojums</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{glassPackages.map(pkg => (<Card key={pkg.id} onClick={() => handleSelect('glassPackage', pkg.id)} className={`cursor-pointer transition-all ${selections.glassPackage === pkg.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-2 h-48">{pkg.imageUrl && <Image src={pkg.imageUrl} alt={pkg.name} width={80} height={100} className="object-contain" />}<p className="font-semibold text-center text-sm mt-2">{pkg.name}</p><p className="text-xs text-muted-foreground text-center">{pkg.description}</p><p className="font-semibold text-sm mt-1">+ {pkg.price?.toFixed(2) || '0.00'} €/m²</p></CardContent></Card>))}</div></AccordionContent></AccordionItem></Card>
                        <Card id="step-9"><AccordionItem value="step-9" className="border-0"><AccordionTrigger className="p-6 hover:no-underline"><CardTitle>9. Aprīkojums</CardTitle></AccordionTrigger><AccordionContent className="px-6 pb-6"><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{accessories.filter(a => a.active).map(acc => (<div key={acc.id} className="flex items-center space-x-4 rounded-md border p-4 hover:bg-muted/50 transition-colors"><Checkbox id={`acc-${acc.id}`} checked={!!selections.accessories[acc.id]} onCheckedChange={(checked) => handleAccessoryToggle(acc.id, checked)} /><div className="flex-grow"><Label htmlFor={`acc-${acc.id}`} className="font-medium cursor-pointer">{acc.name}</Label><p className="text-xs text-muted-foreground">{acc.notes}</p></div><div className="font-semibold text-sm">+ {acc.pricePerUnit.toFixed(2)} €/{acc.unit}</div></div>))}</div></AccordionContent></AccordionItem></Card>
                        
                        <div className="mt-8 space-y-4">
                            <Button size="lg" onClick={handleCalculatePrice} disabled={isCalculating} className="w-full md:w-auto">
                                {isCalculating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} 
                                Aprēķināt cenu
                            </Button>

                            {totalPrice !== null && (
                                <Alert variant="default" className="bg-green-50 border-green-200 flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="flex items-center gap-4">
                                        <AlertCircle className="h-4 w-4 text-green-700"/>
                                        <div>
                                            <AlertTitle className="text-green-800 font-bold">Cena aprēķināta!</AlertTitle>
                                            <AlertDescription className="text-green-700">
                                                Paredzamā cena ir <span className="font-bold text-lg">€{totalPrice.toFixed(2)}</span>.
                                            </AlertDescription>
                                        </div>
                                    </div>
                                    <Button onClick={handleSaveQuote} disabled={isSaving} className="ml-auto">
                                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} 
                                        Saglabāt piedāvājumu
                                    </Button>
                                </Alert>
                            )}
                        </div>
                    </Accordion>
                )}
            </div>
        </div>
        </TooltipProvider>
    );
}
```

---

## File: `src/lib/types.ts` (Relevant Type Definitions)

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

export type Project = {
  id: string;
  name: string;
  customerId: string;
  customerName: string;
  assignedTeamId: string;
  assignedTeamName: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold';
  startDate: string;
  dueDate: string;
  quoteAmount?: number;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'Admin' | 'Sales' | 'Installer';
};

export type Team = {
  id: string;
  name: string;
  members: TeamMember[];
}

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

## File: `src/app/(app)/product-catalog/page.tsx` (Reference for data fetching)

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

## File: `functions/accessories.json` (Seed data for accessories)
```json
[
  {
    "id": "interior-sill-300mm-wood",
    "name": "Palodze iekšēja 300mm koks",
    "unit": "m",
    "pricePerUnit": 33.69,
    "vatExempt": false,
    "notes": "price per running meter"
  },
  {
    "id": "exterior-sill-200mm-tin",
    "name": "Palodze ārējā 200mm skārds",
    "unit": "m",
    "pricePerUnit": 15.50,
    "vatExempt": false,
    "notes": "price per running meter"
  },
  {
    "id": "blinds-standard",
    "name": "Žalūzijas",
    "unit": "gab",
    "pricePerUnit": 50.00,
    "vatExempt": false,
    "notes": "price per piece"
  },
  {
    "id": "mosquito-net",
    "name": "Moskītu tīkls",
    "unit": "gab",
    "pricePerUnit": 35.00,
    "vatExempt": false,
    "notes": "price per piece"
  },
  {
    "id": "installation",
    "name": "Montāža",
    "unit": "gab",
    "pricePerUnit": 100.00,
    "vatExempt": false,
    "notes": "price per window/door"
  },
  {
    "id": "debris-removal",
    "name": "Būvgružu izvešana",
    "unit": "gab",
    "pricePerUnit": 50.00,
    "vatExempt": false,
    "notes": "price per job"
  }
]
```
