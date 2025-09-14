

"use client";

import React, { useState, useEffect } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { collection, getDocs, addDoc, doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Customer, Quote } from "@/lib/types";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Minus, Plus, Send, Loader2, CheckCircle, Download, UserPlus, Users } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddCustomerDialog } from "@/app/(app)/customers/components/add-customer-dialog";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";


const LogiIcon = () => (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="90" height="90" rx="3" fill="white" stroke="#E2E8F0" strokeWidth="2"></rect><rect x="18" y="18" width="64" height="64" fill="#D6E6F2"></rect><path d="M50 18L50 82" stroke="white" strokeWidth="2.5"></path><path d="M18 50L82 50" stroke="white" strokeWidth="2.5"></path></svg>
);
const ArdurvisIcon = () => (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="90" height="90" rx="3" fill="white" stroke="#E2E8F0" strokeWidth="2"></rect><rect x="15" y="10" width="70" height="85" rx="2" fill="white" stroke="#CBD5E0" strokeWidth="2"></rect><rect x="23" y="18" width="54" height="20" rx="1.5" fill="#D6E6F2"></rect><rect x="23" y="42" width="54" height="20" rx="1.5" fill="#D6E6F2"></rect><rect x="23" y="66" width="54" height="20" rx="1.5" fill="#D6E6F2"></rect><rect x="75" y="52" width="4" height="10" rx="1.5" fill="#CBD5E0"></rect></svg>
);
const BidamasDurvisIcon = () => (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="90" height="90" rx="3" fill="white" stroke="#E2E8F0" strokeWidth="2"></rect><rect x="5" y="10" width="90" height="85" rx="2" fill="white" stroke="#CBD5E0" strokeWidth="2"></rect><rect x="13" y="18" width="38" height="70" fill="#D6E6F2"></rect><path d="M50 18L50 88" stroke="white" strokeWidth="2.5"></path><rect x="52" y="18" width="38" height="70" fill="#C0D5E6" fillOpacity="0.8"></rect></svg>
);

const initialConstructionTypes = [
    { id: 'logi', name: 'Logs', icon: <LogiIcon />, imageUrl: '' },
    { id: 'durvis', name: 'Ārdurvis', icon: <ArdurvisIcon />, imageUrl: '' },
    { id: 'bidamas', name: 'Bīdāmās durvis', icon: <BidamasDurvisIcon />, imageUrl: '' },
];


const DivisionIcon = ({ type }: { type: string }) => {
    const baseStyle = { stroke: "#9ca3af", strokeWidth: 4, fill: 'none' };
    const glassFill = "rgba(100, 150, 255, 0.1)";
    switch (type) {
        case '1': return <svg viewBox="0 0 100 150"><rect x="5" y="5" width="90" height="140" rx="5" {...baseStyle} fill={glassFill} /></svg>;
        case '2': return <svg viewBox="0 0 100 150"><rect x="5" y="5" width="90" height="140" rx="5" {...baseStyle} fill={glassFill} /><line x1="5" y1="100" x2="95" y2="100" {...baseStyle} /></svg>;
        case '3': return <svg viewBox="0 0 100 150"><rect x="5" y="5" width="90" height="140" rx="5" {...baseStyle} fill={glassFill} /><line x1="5" y1="50" x2="95" y2="50" {...baseStyle} /></svg>;
        case '4': return <svg viewBox="0 0 150 100"><rect x="5" y="5" width="140" height="90" rx="5" {...baseStyle} fill={glassFill} /><line x1="75" y1="5" x2="75" y2="95" {...baseStyle} /></svg>;
        case '5': return <svg viewBox="0 0 150 100"><rect x="5" y="5" width="140" height="90" rx="5" {...baseStyle} fill={glassFill} /><line x1="5" y1="35" x2="145" y2="35" {...baseStyle} /><line x1="75" y1="35" x2="75" y2="95" {...baseStyle} /></svg>;
        case '6': return <svg viewBox="0 0 200 100"><rect x="5" y="5" width="190" height="90" rx="5" {...baseStyle} fill={glassFill} /><line x1="5" y1="35" x2="195" y2="35" {...baseStyle} /><line x1="68" y1="35" x2="68" y2="95" {...baseStyle} /><line x1="131" y1="35" x2="131" y2="95" {...baseStyle} /></svg>;
        case '7': return <svg viewBox="0 0 250 100"><rect x="5" y="5" width="240" height="90" rx="5" {...baseStyle} fill={glassFill} /><line x1="5" y1="35" x2="245" y2="35" {...baseStyle} /><line x1="65" y1="35" x2="65" y2="95" {...baseStyle} /><line x1="125" y1="35" x2="125" y2="95" {...baseStyle} /><line x1="185" y1="35" x2="185" y2="95" {...baseStyle} /></svg>;
        default: return null;
    }
}

const OpeningIcon = ({ type }: { type: string }) => {
    const frameStyle = { stroke: "#A0AEC0", strokeWidth: 4, fill: "rgba(239, 246, 255, 0.7)" };
    const lineStyle = { stroke: "#A0AEC0", strokeWidth: 1.5, fill: 'none' };
    const plusStyle = { stroke: "#718096", strokeWidth: 1.5, fill: 'none' };
    const iconParts: Record<string, JSX.Element> = {
        'neatverams': <><line x1="45" y1="75" x2="55" y2="75" {...plusStyle} /><line x1="50" y1="70" x2="50" y2="80" {...plusStyle} /></>,'atverams': <><path d="M 20 20 L 80 75 L 20 130" {...lineStyle} /><rect x="18" y="70" width="4" height="10" rx="1" fill="#718096" /></>,'verams': <><path d="M 20 130 L 50 20 L 80 130" {...lineStyle} /><rect x="48" y="18" width="4" height="10" rx="1" fill="#718096" transform="rotate(90 50 20)" /></>,'atverams-verams': <><path d="M 20 20 L 80 75 L 20 130" {...lineStyle} /><path d="M 20 130 L 50 20 L 80 130" {...lineStyle} /><rect x="18" y="70" width="4" height="10" rx="1" fill="#718096" /></>
    };
    const parts = type.split('_');
    if (parts.length === 1) {
        return <svg viewBox="0 0 100 150"><rect x="10" y="10" width="80" height="130" rx="3" {...frameStyle} />{iconParts[type]}</svg>;
    }
    if (parts.length === 2) {
        const [top, bottom] = parts;
        return <svg viewBox="0 0 100 150"><rect x="10" y="10" width="80" height="130" rx="3" {...frameStyle} /><line x1="10" y1="75" x2="90" y2="75" stroke="#A0AEC0" strokeWidth="4" /><g transform="translate(0, 5) scale(1, 0.45)"><rect x="10" y="10" width="80" height="130" rx="3" fill="transparent" />{iconParts[top]}</g><g transform="translate(0, 78) scale(1, 0.45)"><rect x="10" y="10" width="80" height="130" rx="3" fill="transparent" />{iconParts[bottom]}</g></svg>
    }
    return null;
}

const colors = [ { id: 'balta', name: 'Balta', colorCode: '#FFFFFF' }, { id: 'antracits', name: 'Antracīts', colorCode: '#383E42' }, { id: 'zelta-ozols', name: 'Zelta Ozols', colorCode: '#B8860B' }, { id: 'rieksts', name: 'Rieksts', colorCode: '#6F4E37' }, ];

type Step = { title: string; description: string; content: React.ReactNode; };
type ConstructionTypeWithImage = typeof initialConstructionTypes[0];
type OpeningType = { id: string; name: string; imageUrl: string; };
type DivisionType = { id: string; name: string; imageUrl?: string; openings?: OpeningType[]; divisionCount?: number; divisionType?: 'horizontal' | 'vertical'; };

export default function CalculatorPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [currentStep, setCurrentStep] = useState(0);
    const [selections, setSelections] = useState<Record<string, any>>({ 
        customerId: null, 
        width: 1200, 
        height: 1500, 
        windowCount: 1, 
        accessories: {},
        sash1Height: 500, // Default for horizontal split
    });
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [profiles, setProfiles] = useState<any[]>([]);
    const [glassPackages, setGlassPackages] = useState<any[]>([]);
    const [accessories, setAccessories] = useState<any[]>([]);
    const [calculationResult, setCalculationResult] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isAddCustomerOpen, setAddCustomerOpen] = useState(false);
    const [constructionTypes, setConstructionTypes] = useState<ConstructionTypeWithImage[]>(initialConstructionTypes);
    const [divisions, setDivisions] = useState<DivisionType[]>([]);
    const [openingTypes, setOpeningTypes] = useState<OpeningType[]>([]);

    const selectedDivisionInfo = divisions.find(d => d.id === selections.division);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profilesSnap, accessoriesSnap, customersSnap, calculatorSettingsSnap] = await Promise.all([
                    getDocs(collection(db, "profiles")),
                    getDocs(collection(db, "accessories")),
                    getDocs(collection(db, "customers")),
                    getDoc(doc(db, "calculator-settings", "main-v3")),
                ]);

                const profilesData = profilesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const accessoriesData = accessoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const customersData = customersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
                
                if (calculatorSettingsSnap.exists()) {
                    const calculatorSettings = calculatorSettingsSnap.data().settings;
                    
                    const updatedConstructionTypes = initialConstructionTypes.map(ct => {
                        const setting = calculatorSettings.find((s:any) => s.id === ct.id);
                        return setting ? { ...ct, imageUrl: setting.imageUrl } : ct;
                    });
                    setConstructionTypes(updatedConstructionTypes);

                    const defaultConstruction = calculatorSettings[0];
                    if (defaultConstruction && defaultConstruction.divisions) {
                        setDivisions(defaultConstruction.divisions);
                    }
                }

                const allGlassOptions = profilesData.flatMap(p => p.glassOptions || []);
                const uniqueGlassOptions = Array.from(new Map(allGlassOptions.map(item => [item.id, item])).values());

                setProfiles(profilesData);
                setGlassPackages(uniqueGlassOptions);
                setAccessories(accessoriesData);
                setCustomers(customersData);
            } catch (error) {
                console.error("Error fetching data: ", error);
            }
        };
        fetchData();
    }, []);

    const handleAddCustomer = async (newCustomer: Omit<Customer, 'id' | 'avatar' | 'interactionHistory' | 'revenue' | 'status'>) => {
        const newCustomerData = {
          ...newCustomer,
          interactionHistory: [{
              date: new Date().toISOString().split('T')[0],
              type: 'Other' as const,
              notes: 'Клиент создан через калькулятор.'
          }],
          revenue: 0,
          status: 'Lead' as const,
          avatar: String(customers.length + 1),
        };
        
        const docRef = await addDoc(collection(db, "customers"), newCustomerData);
        const newCustomerWithId = { ...newCustomerData, id: docRef.id };
        setCustomers(prevCustomers => [...prevCustomers, newCustomerWithId]);
        handleSelect('customerId', newCustomerWithId.id);
      };

    const handleSelect = (key: string, value: any) => {
        setSelections(prev => ({ ...prev, [key]: value }));
        setCalculationResult(null); // Reset calculation on selection change
        if (key === 'division') {
            const selectedDivision = divisions.find(d => d.id === value);
            setOpeningTypes(selectedDivision?.openings || []);
            handleSelect('openingType', null);
            // Reset sash heights on division change
            setSelections(prev => ({...prev, sash1Height: Math.floor(prev.height / 2), sash2Height: Math.ceil(prev.height / 2)}));
        }
    };
    const handleAccessoryToggle = (id: string, checked: boolean) => {
        setSelections(prev => ({ ...prev, accessories: { ...prev.accessories, [id]: checked } }));
        setCalculationResult(null);
    };
    const handleDimensionChange = (key: 'width' | 'height', value: number) => {
        if (value >= 300) {
            handleSelect(key, value);
            if (key === 'height' && selectedDivisionInfo?.divisionType === 'horizontal') {
                // Keep sash1Height, recalculate sash2Height
                const newSash1Height = selections.sash1Height > value ? value : selections.sash1Height;
                setSelections(prev => ({ ...prev, height: value, sash1Height: newSash1Height, sash2Height: value - newSash1Height }));
            }
        }
    };

    const handleSashHeightChange = (sash: 'sash1Height' | 'sash2Height', value: number) => {
        const otherSash = sash === 'sash1Height' ? 'sash2Height' : 'sash1Height';
        const totalHeight = selections.height;
        if (value > 0 && value < totalHeight) {
            setSelections(prev => ({...prev, [sash]: value, [otherSash]: totalHeight - value}));
        }
    }


    const handleCalculatePrice = async () => {
        setIsLoading(true);
        setCalculationResult(null);
        try {
            const functions = getFunctions();
            const calculatePrice = httpsCallable(functions, 'calculatePrice');
            const selectedAccessories = Object.entries(selections.accessories)
                .filter(([, checked]) => checked)
                .map(([id]) => ({ id, quantity: 1 }));

            const result = await calculatePrice({
                profileId: selections.profile,
                glassId: selections.glassPackage,
                width: selections.width,
                height: selections.height,
                accessories: selectedAccessories,
                customerId: selections.customerId, // Pass customer ID
            });
            setCalculationResult(result.data);
        } catch (error) {
            console.error("Error calculating price: ", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateQuote = async () => {
        if (!calculationResult || !selections.customerId) return;
        setIsLoading(true);
        try {
            const selectedCustomer = customers.find(c => c.id === selections.customerId);
            
            const functions = getFunctions();
            const generateInvoice = httpsCallable(functions, 'generateInvoice');
            const invoiceResult: any = await generateInvoice({
                calculation: calculationResult,
                customerName: selectedCustomer?.name,
                customerEmail: selectedCustomer?.email,
            });

            const quoteId = invoiceResult.data.invoiceId;

            const newQuoteData: Omit<Quote, 'id'> = {
                customerId: selections.customerId,
                customerName: selectedCustomer?.name || 'N/A',
                amount: calculationResult.totalWithVat * (selections.windowCount || 1),
                status: 'Draft',
                createdAt: new Date().toISOString(),
                items: [
                    {
                        description: `${calculationResult.profile.name} (${calculationResult.width}x${calculationResult.height}mm)`,
                        quantity: selections.windowCount || 1,
                        price: calculationResult.basePrice
                    },
                    ...calculationResult.accessoriesBreakdown.map((item:any) => ({
                        description: item.name,
                        quantity: item.quantity * (selections.windowCount || 1),
                        price: item.price
                    }))
                ],
                invoiceUrl: invoiceResult.data.invoiceUrl, // Add PDF URL
            };
            
            const quoteCollection = collection(db, "quotes");
            // Use the invoiceId as the quote document ID
            const quoteRef = doc(quoteCollection, quoteId);
            await setDoc(quoteRef, newQuoteData);
            
            toast({
                title: "Piedāvājums izveidots!",
                description: `Piedāvājums ${quoteId} ir veiksmīgi izveidots.`,
            });
            router.push('/quotes');

        } catch (error) {
            console.error("Error creating quote: ", error);
            toast({
                variant: "destructive",
                title: "Kļūda",
                description: "Neizdevās izveidot piedāvājumu. Lūdzu, mēģiniet vēlreiz.",
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const getSummary = () => {
        const selectedConstruction = constructionTypes.find(c => c.id === selections.constructionType)?.name || 'N/A';
        const selectedProfile = profiles.find(p => p.id === selections.profile)?.name || 'N/A';
        const selectedDivision = divisions.find(d => d.id === selections.division)?.name || 'N/A';
        const selectedOpening = openingTypes.find(o => o.id === selections.openingType)?.name || 'N/A';
        const selectedColor = colors.find(c => c.id === selections.color)?.name || 'N/A';
        const selectedGlass = glassPackages.find(g => g.id === selections.glassPackage)?.name || 'N/A';
        const selectedAccessories = accessories
            .filter(acc => selections.accessories[acc.id])
            .map(acc => acc.name);

        return {
            items: [
                { label: 'Konstrukcija', value: selectedConstruction },
                { label: 'Profils', value: selectedProfile },
                { label: 'Dalījums', value: selectedDivision },
                { label: 'Vēršanās', value: selectedOpening },
                { label: 'Izmēri', value: `${selections.width} x ${selections.height} mm` },
                { label: 'Logu skaits', value: selections.windowCount },
                { label: 'Krāsa', value: selectedColor },
                { label: 'Stikla pakete', value: selectedGlass },
                { label: 'Papildaprīkojums', value: selectedAccessories.length > 0 ? selectedAccessories.join(', ') : 'Nav' },
            ],
        };
    };

    const customerStep = {
        title: '0. Izvēlieties klientu', description: 'Izvēlieties klientu no saraksta vai izveidojiet jaunu.',
        content: (
            <div className="max-w-md mx-auto flex flex-col items-center justify-center h-full gap-6">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users /> Esošais klients</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Label htmlFor="customer-select">Atlasiet klientu</Label>
                        <Select onValueChange={(value) => handleSelect('customerId', value)}>
                            <SelectTrigger id="customer-select">
                                <SelectValue placeholder="Izvēlieties klientu..." />
                            </SelectTrigger>
                            <SelectContent>
                                {customers.map(customer => (
                                    <SelectItem key={customer.id} value={customer.id}>
                                        {customer.name} ({customer.email})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>
                <Separator orientation="horizontal" />
                <Button variant="outline" onClick={() => setAddCustomerOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Izveidot jaunu klientu
                </Button>
            </div>
        )
    };

    const allSteps: Step[] = [
        customerStep,
        { 
            title: '1. PVC Konstrukcija', 
            description: 'Izvēlies nepieciešamās PVC konstrukcijas veidu un sāc montēt!', 
            content: (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {constructionTypes.map(type => (
                        <Card 
                            key={type.id} 
                            onClick={() => handleSelect('constructionType', type.id)} 
                            className={`cursor-pointer transition-all ${selections.constructionType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardContent className="p-4 flex flex-col items-center justify-center gap-4 h-48">
                                {type.imageUrl ? (
                                    <Image src={type.imageUrl} alt={type.name} width={100} height={100} className="object-contain" />
                                ) : (
                                    type.icon
                                )}
                                <p className="font-semibold text-center">{type.name}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) 
        },
        { 
            title: '2. Profils', 
            description: 'Izvēlieties profilu uz tā nospiežot.', 
            content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {profiles.map(profile => (
                        <Card 
                            key={profile.id} 
                            onClick={() => handleSelect('profile', profile.id)} 
                            className={`cursor-pointer transition-all flex flex-col ${selections.profile === profile.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardHeader>
                                <CardTitle>{profile.name}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col items-center gap-4">
                                <Image 
                                    src={profile.imageUrl || `https://picsum.photos/seed/${profile.id}/200/200`} 
                                    alt={profile.name} 
                                    width={200} 
                                    height={200}
                                    data-ai-hint="window profile cross-section"
                                    className="object-contain"
                                />
                                <div className="text-sm text-muted-foreground space-y-1 text-center mt-4 w-full">
                                    <p className="font-semibold text-foreground">{profile.description}</p>
                                    <p>Iebūves dziļums - {profile.depth} mm</p>
                                    <p>Kameru skaits - {profile.chambers}</p>
                                    <p>Blīvgumijas - {profile.seals}</p>
                                    <p>Furnitūra - {profile.fittings}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) 
        },
        { 
            title: '3. Dalījuma veids', 
            description: 'Izvēlieties dalījuma veidu savai konstrukcijai!', 
            content: (
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {divisions.map(division => (
                        <Card 
                            key={division.id} 
                            onClick={() => { handleSelect('division', division.id); }} 
                            className={`cursor-pointer transition-all flex flex-col items-center justify-center p-2 min-h-[120px] ${selections.division === division.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                             {division.imageUrl ? (
                                <Image src={division.imageUrl} alt={division.name} width={100} height={100} className="object-contain" />
                            ) : (
                                <DivisionIcon type={division.id} />
                            )}
                             <p className="font-semibold text-center text-xs mt-2">{division.name}</p>
                        </Card>
                    ))}
                </div>
            ) 
        },
        { 
            title: '4. Vēršanās veids', 
            description: 'Izvēlieties vēršanās veidu savai konstrukcijai!', 
            content: (() => { 
                if (openingTypes.length > 0) { 
                    return <div className={`grid grid-cols-2 md:grid-cols-4 gap-4`}>
                        {openingTypes.map(type => (
                            <Card key={type.id} onClick={() => handleSelect('openingType', type.id)} className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}>
                                <CardContent className="p-4 flex flex-col items-center justify-center gap-4">
                                    <div className="h-40 w-full flex items-center justify-center">
                                        {type.imageUrl ? (
                                             <Image src={type.imageUrl} alt={type.name} width={150} height={150} className="object-contain" />
                                        ) : (
                                            <OpeningIcon type={type.id} />
                                        )}
                                    </div>
                                    <p className="font-semibold text-center text-xs">{type.name}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>;
                } 
                return <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                    <p className="text-lg font-semibold">Vēršanās veida izvēle šim dalījumam nav nokonfigurēta.</p>
                    <p>Lūdzu, dodieties uz Produktu katalogu, lai pievienotu vēršanās veidus.</p>
                </div>;
            })() 
        },
        { 
            title: '5. Izmēri', 
            description: 'Ievadiet nepieciešamos izmērus milimetros (mm).', 
            content: (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="space-y-6">
                        <div>
                            <Label htmlFor="width" className="text-base font-semibold">Kopējais platums (mm)</Label>
                            <Input id="width" type="number" value={selections.width} onChange={e => handleDimensionChange('width', parseInt(e.target.value))} className="w-full text-lg font-bold mt-1" min={300} max={2500} step={10} />
                            <p className="text-sm text-muted-foreground mt-1">{selections.width}mm = {(selections.width / 10).toFixed(1)}cm = {(selections.width / 1000).toFixed(2)}m</p>
                            <p className="text-xs text-muted-foreground mt-2">Pieejamo izmēru diapazons: 300 mm - 2500 mm</p>
                        </div>
                        <div>
                             <Label htmlFor="height" className="text-base font-semibold">Kopējais augstums (mm)</Label>
                            <Input id="height" type="number" value={selections.height} onChange={e => handleDimensionChange('height', parseInt(e.target.value))} className="w-full text-lg font-bold mt-1" min={300} max={3000} step={10} />
                            <p className="text-sm text-muted-foreground mt-1">{selections.height}mm = {(selections.height / 10).toFixed(1)}cm = {(selections.height / 1000).toFixed(2)}m</p>
                            <p className="text-xs text-muted-foreground mt-2">Pieejamo izmēru diapazons: 300 mm - 3000 mm</p>
                        </div>
                        <p className="text-sm text-muted-foreground font-semibold">Ievadītajam augstumam klāt nāk 30mm bieza palodžu līste.</p>
                        <div>
                            <Label htmlFor="windowCount" className="text-base font-semibold">Logu skaits</Label>
                            <Input id="windowCount" type="number" value={selections.windowCount} onChange={e => handleSelect('windowCount', parseInt(e.target.value))} className="w-full text-lg font-bold mt-1" min={1} />
                        </div>
                         {selectedDivisionInfo?.divisionType === 'horizontal' && (
                            <div className="border-t pt-4">
                                <h4 className="text-base font-semibold mb-2">Sekciju augstumi</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="sash1Height" className="text-sm">Apakšējās sekcijas augstums</Label>
                                        <Input id="sash1Height" type="number" value={selections.sash1Height} onChange={e => handleSashHeightChange('sash1Height', parseInt(e.target.value))} className="w-full mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="sash2Height" className="text-sm">Augšējās sekcijas augstums</Label>
                                        <Input id="sash2Height" type="number" value={selections.height - selections.sash1Height} onChange={e => handleSashHeightChange('sash2Height', parseInt(e.target.value))} className="w-full mt-1" />
                                    </div>
                                </div>
                            </div>
                         )}
                    </div>
                    <div className="relative flex flex-col items-center justify-center h-full min-h-[400px]">
                        <div className="flex flex-col items-center mb-2 w-64">
                            <div className="flex justify-between w-full text-muted-foreground">
                                <span>&#x25C0;</span>
                                <div className="flex-grow border-b border-dashed border-muted-foreground self-center mx-1"></div>
                                <span>&#x25B6;</span>
                            </div>
                            <div className="bg-slate-700 text-white text-xs font-semibold px-3 py-1 rounded -mt-3.5">
                                {selections.width} mm
                            </div>
                        </div>

                        <div className="flex items-center">
                            <div className="flex flex-row items-center mr-2 h-64">
                               <div className="flex flex-col justify-between h-full text-muted-foreground">
                                     <span>&#x25B2;</span>
                                     <div className="flex-grow border-r border-dashed border-muted-foreground self-center my-1"></div>
                                     <span>&#x25BC;</span>
                               </div>
                                <div className="bg-slate-700 text-white text-xs font-semibold px-2 py-1 rounded -ml-3.5" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
                                    {selections.height} mm
                                </div>
                            </div>
                            
                            <div className="relative w-64 h-64">
                                <Image 
                                    src={openingTypes.find(o => o.id === selections.openingType)?.imageUrl || `https://picsum.photos/seed/placeholder/400/600`}
                                    alt="Window Visualization"
                                    fill
                                    className="object-contain border-2 border-slate-300 rounded-md"
                                />
                                {selectedDivisionInfo?.divisionType === 'horizontal' && (
                                    <>
                                        <div className="absolute top-0 right-[-60px] text-xs bg-white/70 p-1 rounded border">
                                            {selections.height - selections.sash1Height}
                                        </div>
                                        <div className="absolute bottom-0 right-[-60px] text-xs bg-white/70 p-1 rounded border">
                                            {selections.sash1Height}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                        
                        {(selectedDivisionInfo?.divisionCount || 0) > 1 && (
                            <div className="flex justify-center items-center mt-2 w-64">
                                {Array.from({ length: selectedDivisionInfo!.divisionCount! }).map((_, i, arr) => (
                                    <React.Fragment key={i}>
                                        <div className="text-sm text-muted-foreground font-semibold">
                                            {Math.floor(selections.width / arr.length)}
                                        </div>
                                        {i < arr.length - 1 && <div className="border-l h-4 mx-2"></div>}
                                    </React.Fragment>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) 
        },
        { title: '6. Krāsa', description: 'Izvēlieties krāsu savai konstrukcijai.', content: <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{colors.map(color => (<Card key={color.id} onClick={() => handleSelect('color', color.id)} className={`cursor-pointer transition-all ${selections.color === color.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-4"><div className="w-24 h-24 rounded-full border-4" style={{ backgroundColor: color.colorCode, borderColor: selections.color === color.id ? 'hsl(var(--primary))' : color.colorCode }}></div><p className="font-semibold text-center">{color.name}</p></CardContent></Card>))}</div> },
        { title: '7. Stikla pakete', description: 'Izvēlieties stikla paketi ar atbilstošu siltuma un skaņas izolāciju.', content: <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{glassPackages.map(pkg => (<Card key={pkg.id} onClick={() => handleSelect('glassPackage', pkg.id)} className={`cursor-pointer transition-all flex flex-col ${selections.glassPackage === pkg.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardHeader><CardTitle>{pkg.name}</CardTitle><CardDescription>{pkg.description}</CardDescription></CardHeader><CardContent className="flex-grow flex items-center justify-center"><p className="text-2xl font-bold text-primary">{pkg.extraPricePerM2 > 0 ? `+${pkg.extraPricePerM2.toFixed(2)} €/m²` : 'Iekļauts'}</p></CardContent></Card>))}</div> },
        { title: '8. Aprīkojums un Pakalpojumi', description: 'Pievienojiet papildu aprīkojumu un nepieciešamos pakalpojumus.', content: <div className="space-y-4">{accessories.map(acc => (<div key={acc.id} className="flex items-center space-x-4 rounded-md border p-4"><Checkbox id={acc.id} onCheckedChange={(checked) => handleAccessoryToggle(acc.id, checked as boolean)} checked={!!selections.accessories[acc.id]} /><Label htmlFor={acc.id} className="flex-grow text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{acc.name}</Label><p className="text-sm font-semibold">+ {acc.pricePerUnit.toFixed(2)} €</p></div>))}</div> },
        { title: '9. Kopsavilkums un Cena', description: 'Pārbaudiet savu pasūtījumu un uzziniet aptuveno cenu.', content: (() => { const summary = getSummary(); return <div className="grid grid-cols-1 md:grid-cols-2 gap-8"><div><h3 className="text-lg font-semibold mb-4">Jūsu izvēles:</h3><div className="space-y-3">{summary.items.map(item => (<div key={item.label} className="flex justify-between items-center text-sm pb-2 border-b"><span className="text-muted-foreground">{item.label}:</span><span className="font-semibold text-right">{item.value}</span></div>))}</div></div><div className="rounded-lg bg-secondary/50 p-6 flex flex-col justify-center">{!calculationResult && <div className="flex flex-col items-center justify-center gap-4 text-center"><p>Lai saņemtu cenas piedāvājumu, nospiediet pogu zemāk.</p><Button onClick={handleCalculatePrice} disabled={isLoading}>{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aprēķināt cenu</Button></div>}{isLoading && <div className="flex items-center justify-center h-full"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>}{calculationResult && <div><h3 className="text-lg font-semibold mb-4">Aptuvenā cena:</h3><div className="space-y-2"><div className="flex justify-between text-muted-foreground"><span>Pamatcena ({selections.windowCount} logi):</span><span>{(calculationResult.basePrice * selections.windowCount).toFixed(2)} {calculationResult.currency}</span></div>{calculationResult.accessoriesBreakdown.map((item:any) => <div key={item.id} className="flex justify-between text-muted-foreground text-sm pl-4"><span>{item.name} ({item.quantity * selections.windowCount} {item.unit}):</span><span>+ {(item.line * selections.windowCount).toFixed(2)} {calculationResult.currency}</span></div>)}<Separator className="my-2 bg-border" /><div className="flex justify-between text-muted-foreground"><span>Cena bez PVN:</span><span>{(calculationResult.subtotal * selections.windowCount).toFixed(2)} {calculationResult.currency}</span></div><div className="flex justify-between text-muted-foreground"><span>PVN {calculationResult.vatPercent}%:</span><span>{(calculationResult.vat * selections.windowCount).toFixed(2)} {calculationResult.currency}</span></div><Separator className="my-2 bg-border" /><div className="flex justify-between text-2xl font-bold text-primary"><span>Kopā:</span><span>{(calculationResult.totalWithVat * selections.windowCount).toFixed(2)} {calculationResult.currency}</span></div></div><p className="text-xs text-muted-foreground mt-4">*Šī ir aptuvena cena. Mūsu menedžeris sazināsies ar jums, lai precizētu detaļas un gala cenu.</p></div>}</div></div>; })() }
    ];

    const steps = selections.customerId ? allSteps.slice(1) : [customerStep];
    const activeStep = selections.customerId ? currentStep : 0;
    const totalSteps = selections.customerId ? allSteps.length -1 : 1;
    const progress = ((activeStep + 1) / totalSteps) * 100;

    const nextStep = () => {
        if (!selections.customerId) return;
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };
    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const isFinalStep = selections.customerId && currentStep === steps.length - 1;
    const selectedCustomer = customers.find(c => c.id === selections.customerId);

    return (
        <div className="space-y-6">
            <PageHeader title="Ātrais Kalkulators" description="Izveidojiet piedāvājumu iekšējai lietošanai." />

             <AddCustomerDialog
                open={isAddCustomerOpen}
                onOpenChange={setAddCustomerOpen}
                onCustomerAdded={handleAddCustomer}
            />

            <Card>
                <CardHeader>
                   <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>{steps[activeStep].title}</CardTitle>
                            <CardDescription>{steps[activeStep].description}</CardDescription>
                            {selectedCustomer && (
                                <p className="text-sm font-semibold text-primary mt-2">
                                    Piedāvājums priekš: {selectedCustomer.name}
                                </p>
                            )}
                        </div>
                        {selections.customerId && (
                            <div className="text-right">
                                <p className="text-sm font-medium">Solis {activeStep + 1} no {totalSteps}</p>
                                <Progress value={progress} className="w-48 mt-1" />
                            </div>
                        )}
                   </div>
                </CardHeader>
                <CardContent className="min-h-[400px]">
                    {steps[activeStep].content}
                </CardContent>
                <CardFooter className="flex justify-between">
                    {selections.customerId ? (
                        <>
                            <Button variant="outline" onClick={prevStep} disabled={activeStep === 0}><ArrowLeft className="mr-2 h-4 w-4" /> Atpakaļ</Button>
                            {isFinalStep ? (
                                <Button onClick={handleCreateQuote} disabled={!calculationResult || isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Send className="mr-2 h-4 w-4" /> Izveidot Piedāvājumu
                                </Button>
                            ) : (
                                <Button onClick={nextStep}>Tālāk <ArrowRight className="ml-2 h-4 w-4" /></Button>
                            )}
                        </>
                    ) : (
                        <div /> // Placeholder for layout
                    )}
                </CardFooter>
            </Card>

        </div>
    );
}
