

"use client";

import { useState, useEffect } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { collection, getDocs, addDoc } from "firebase/firestore";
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
import { AddCustomerDialog } from "../customers/components/add-customer-dialog";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

const WindowIcon = () => (
    <svg width="80" height="120" viewBox="0 0 80 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="frameGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E0E0E0"/>
          <stop offset="10%" stopColor="#F5F5F5"/>
          <stop offset="50%" stopColor="#FFFFFF"/>
          <stop offset="90%" stopColor="#F5F5F5"/>
          <stop offset="100%" stopColor="#E0E0E0"/>
        </linearGradient>
        <linearGradient id="glassGradient" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.1)"/>
            <stop offset="100%" stopColor="rgba(173, 216, 230, 0.3)"/>
        </linearGradient>
        <filter id="innerShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feComponentTransfer in="SourceAlpha">
                <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="2"/>
            <feOffset dx="2" dy="2" result="offsetblur"/>
            <feFlood floodColor="rgba(0,0,0,0.2)" result="color"/>
            <feComposite in2="offsetblur" operator="in"/>
            <feComposite in2="SourceAlpha" operator="in" />
            <feMerge>
                <feMergeNode in="SourceGraphic"/>
                <feMergeNode />
            </feMerge>
        </filter>
      </defs>
      <rect width="80" height="120" fill="#F7FAFC"/>
      <rect x="5" y="5" width="70" height="110" rx="2" fill="url(#frameGradient)" stroke="#B0B0B0" strokeWidth="1"/>
      <rect x="12" y="12" width="56" height="96" fill="url(#glassGradient)" style={{filter: 'url(#innerShadow)'}}/>
    </svg>
);

const DoorIcon = () => (
    <svg width="80" height="120" viewBox="0 0 80 120" fill="none" xmlns="http://www.w3.org/2000/svg">
       <defs>
        <linearGradient id="frameGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E0E0E0"/>
          <stop offset="10%" stopColor="#F5F5F5"/>
          <stop offset="50%" stopColor="#FFFFFF"/>
          <stop offset="90%" stopColor="#F5F5F5"/>
          <stop offset="100%" stopColor="#E0E0E0"/>
        </linearGradient>
         <linearGradient id="panelGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF"/>
            <stop offset="100%" stopColor="#F0F0F0"/>
        </linearGradient>
        <linearGradient id="glassGradient" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.1)"/>
            <stop offset="100%" stopColor="rgba(173, 216, 230, 0.3)"/>
        </linearGradient>
        <filter id="innerShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feComponentTransfer in="SourceAlpha">
                <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="2"/>
            <feOffset dx="2" dy="2" result="offsetblur"/>
            <feFlood floodColor="rgba(0,0,0,0.2)" result="color"/>
            <feComposite in2="offsetblur" operator="in"/>
            <feComposite in2="SourceAlpha" operator="in" />
            <feMerge>
                <feMergeNode in="SourceGraphic"/>
                <feMergeNode />
            </feMerge>
        </filter>
      </defs>
      <rect width="80" height="120" fill="#F7FAFC"/>
      <rect x="5" y="5" width="70" height="110" rx="2" fill="url(#frameGradient)" stroke="#B0B0B0" strokeWidth="1"/>
      <rect x="12" y="12" width="56" height="96" fill="url(#panelGradient)" style={{filter: 'url(#innerShadow)'}}/>
      <rect x="18" y="18" width="44" height="30" fill="url(#glassGradient)" stroke="#C0C0C0" strokeWidth="0.5" />
      <rect x="62" y="65" width="4" height="10" rx="1" fill="#A0A0A0"/>
    </svg>
);

const SlidingDoorIcon = () => (
    <svg width="80" height="120" viewBox="0 0 80 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="frameGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E0E0E0"/>
          <stop offset="10%" stopColor="#F5F5F5"/>
          <stop offset="50%" stopColor="#FFFFFF"/>
          <stop offset="90%" stopColor="#F5F5F5"/>
          <stop offset="100%" stopColor="#E0E0E0"/>
        </linearGradient>
        <linearGradient id="glassGradient" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.1)"/>
            <stop offset="100%" stopColor="rgba(173, 216, 230, 0.3)"/>
        </linearGradient>
         <filter id="innerShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feComponentTransfer in="SourceAlpha">
                <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="2"/>
            <feOffset dx="2" dy="2" result="offsetblur"/>
            <feFlood floodColor="rgba(0,0,0,0.2)" result="color"/>
            <feComposite in2="offsetblur" operator="in"/>
            <feComposite in2="SourceAlpha" operator="in" />
            <feMerge>
                <feMergeNode in="SourceGraphic"/>
                <feMergeNode />
            </feMerge>
        </filter>
      </defs>
      <rect width="80" height="120" fill="#F7FAFC"/>
      {/* Main frame */}
      <rect x="5" y="5" width="70" height="110" rx="2" fill="url(#frameGradient)" stroke="#B0B0B0" strokeWidth="1"/>
      {/* Glass pane */}
      <rect x="12" y="12" width="56" height="96" fill="url(#glassGradient)" style={{filter: 'url(#innerShadow)'}}/>
      {/* Sliding indicator line */}
      <path d="M 40 12 L 40 108" stroke="#B0B0B0" strokeWidth="1.5" strokeDasharray="3 3"/>
       {/* Arrow */}
      <path d="M 30 100 L 40 95 L 30 90" stroke="#808080" strokeWidth="1.5" fill="none"/>
      <path d="M 50 100 L 40 105 L 50 110" stroke="#808080" strokeWidth="1.5" fill="none"/>
    </svg>
);


const constructionTypes = [
    { id: 'logi', name: 'Logs', icon: <WindowIcon /> },
    { id: 'durvis', name: 'Ārdurvis', icon: <DoorIcon /> },
    { id: 'bidamas', name: 'Bīdāmās durvis', icon: <SlidingDoorIcon /> },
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
const divisions = [ { id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }, { id: '5' }, { id: '6' }, { id: '7' } ];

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

const singleSashOpeningTypes = [ { id: 'neatverams', name: 'Neatverams' }, { id: 'atverams', name: 'Atverams' }, { id: 'verams', name: 'Verams no augšas' }, { id: 'atverams-verams', name: 'Atverams / Verams' }, ];
const multiSashOpeningTypes = [ { id: 'neatverams_neatverams', name: 'Augšā Fiksēts / Apakšā Fiksēts' }, { id: 'neatverams_atverams-verams', name: 'Augšā Fiksēts / Apakšā Atv./Verams' }, { id: 'verams_neatverams', name: 'Augšā Verams / Apakšā Fiksēts' }, { id: 'verams_atverams-verams', name: 'Augšā Verams / Apakšā Atv./Verams' }, { id: 'atverams-verams_neatverams', name: 'Augšā Atv./Verams / Apakšā Fiksēts' }, { id: 'atverams-verams_atverams-verams', name: 'Augšā Atv./Verams / Apakšā Atv./Verams' }, ];
const colors = [ { id: 'balta', name: 'Balta', colorCode: '#FFFFFF' }, { id: 'antracits', name: 'Antracīts', colorCode: '#383E42' }, { id: 'zelta-ozols', name: 'Zelta Ozols', colorCode: '#B8860B' }, { id: 'rieksts', name: 'Rieksts', colorCode: '#6F4E37' }, ];

type Step = { title: string; description: string; content: React.ReactNode; };

export default function CalculatorPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [currentStep, setCurrentStep] = useState(0);
    const [selections, setSelections] = useState<Record<string, any>>({ customerId: null, width: 1200, height: 1500, accessories: {} });
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [profiles, setProfiles] = useState<any[]>([]);
    const [glassPackages, setGlassPackages] = useState<any[]>([]);
    const [accessories, setAccessories] = useState<any[]>([]);
    const [calculationResult, setCalculationResult] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isAddCustomerOpen, setAddCustomerOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profilesSnap, accessoriesSnap, customersSnap] = await Promise.all([
                    getDocs(collection(db, "profiles")),
                    getDocs(collection(db, "accessories")),
                    getDocs(collection(db, "customers")),
                ]);

                const profilesData = profilesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const accessoriesData = accessoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const customersData = customersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
                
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
    };
    const handleAccessoryToggle = (id: string, checked: boolean) => {
        setSelections(prev => ({ ...prev, accessories: { ...prev.accessories, [id]: checked } }));
        setCalculationResult(null);
    };
    const handleDimensionChange = (key: 'width' | 'height', value: number) => {
        if (value >= 500) {
            handleSelect(key, value);
        }
    };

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
                amount: calculationResult.totalWithVat,
                status: 'Draft',
                createdAt: new Date().toISOString(),
                items: calculationResult.accessoriesBreakdown.map((item:any) => ({
                    description: item.name,
                    quantity: item.qty,
                    price: item.pricePerUnit
                })),
                invoiceUrl: invoiceResult.data.invoiceUrl, // Add PDF URL
            };

            await addDoc(collection(db, "quotes"), newQuoteData);
            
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
        const selectedDivision = selections.division ? `Tips ${selections.division}` : 'N/A';
        let selectedOpening = 'N/A';
        if (selections.openingType) {
            const openingTypes = [...singleSashOpeningTypes, ...multiSashOpeningTypes];
            selectedOpening = openingTypes.find(o => o.id === selections.openingType)?.name || 'N/A';
        }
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
        { title: '1. PVC Konstrukcija', description: 'Izvēlies nepieciešamās PVC konstrukcijas veidu un sāc montēt!', content: <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{constructionTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('constructionType', type.id)} className={`cursor-pointer transition-all ${selections.constructionType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-4 h-48">{type.icon}<p className="font-semibold text-center">{type.name}</p></CardContent></Card>))}</div> },
        { title: '2. Profils', description: 'Izvēlieties profilus savai konstrukcijai!', content: <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{profiles.map(profile => (<Card key={profile.id} onClick={() => handleSelect('profile', profile.id)} className={`cursor-pointer transition-all ${selections.profile === profile.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardHeader><CardTitle>{profile.name}</CardTitle></CardHeader><CardContent className="flex flex-col items-center gap-4"><Image src={profile.imageUrl || `https://picsum.photos/seed/${profile.id}/150/150`} alt={profile.name} width={150} height={150} data-ai-hint="window profile" /><p className="text-xs text-muted-foreground">{profile.description || `Siltuma koeficients Uw=${profile.uw}, Stikla paketes biezums - ${profile.glassThickness} mm, Sistēmas dziļums - ${profile.systemDepth} mm, Kameras - ${profile.chambers}, Blīvējums - ${profile.seals}`}</p></CardContent></Card>))}</div> },
        { title: '3. Dalījuma veids', description: 'Izvēlieties dalījuma veidu savai konstrukcijai!', content: <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">{divisions.map(division => (<Card key={division.id} onClick={() => { handleSelect('division', division.id); handleSelect('openingType', null); }} className={`cursor-pointer transition-all flex items-center justify-center p-2 min-h-[120px] ${selections.division === division.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><DivisionIcon type={division.id} /></Card>))}</div> },
        { title: '4. Vēršanās veids', description: 'Izvēlieties vēršanās veidu savai konstrukcijai!', content: (() => { let openingTypes = []; let gridCols = 'grid-cols-2 md:grid-cols-4'; if (selections.division === '1') { openingTypes = singleSashOpeningTypes; } else if (selections.division === '2') { openingTypes = multiSashOpeningTypes; gridCols = 'grid-cols-2 md:grid-cols-3'; } if (openingTypes.length > 0) { return <div className={`grid ${gridCols} gap-4`}>{openingTypes.map(type => (<Card key={type.id} onClick={() => handleSelect('openingType', type.id)} className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-4"><div className="h-40 w-24 flex items-center justify-center"><OpeningIcon type={type.id} /></div><p className="font-semibold text-center text-xs">{type.name}</p></CardContent></Card>))}</div>; } return <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center"><p className="text-lg font-semibold">Vēršanās veida izvēle šobrīd ir pieejama tikai noteiktiem dalījuma veidiem.</p><p>Lūdzu, izvēlieties citu dalījuma veidu, piemēram, pirmo vai otro.</p></div>; })() },
        { title: '5. Izmēri', description: 'Ievadiet nepieciešamos izmērus milimetros (mm).', content: <div className="flex justify-center items-center gap-8 p-8"><div className="flex flex-col gap-4 items-center"><Label htmlFor="width" className="text-lg font-semibold">Platums (mm)</Label><div className="flex items-center gap-2"><Button variant="outline" size="icon" onClick={() => handleDimensionChange('width', selections.width - 50)}><Minus/></Button><Input id="width" type="number" value={selections.width} onChange={e => handleDimensionChange('width', parseInt(e.target.value))} className="w-32 text-center text-xl font-bold" min={500} step={50} /><Button variant="outline" size="icon" onClick={() => handleDimensionChange('width', selections.width + 50)}><Plus/></Button></div></div><div className="flex flex-col gap-4 items-center"><Label htmlFor="height" className="text-lg font-semibold">Augstums (mm)</Label><div className="flex items-center gap-2"><Button variant="outline" size="icon" onClick={() => handleDimensionChange('height', selections.height - 50)}><Minus/></Button><Input id="height" type="number" value={selections.height} onChange={e => handleDimensionChange('height', parseInt(e.target.value))} className="w-32 text-center text-xl font-bold" min={500} step={50} /><Button variant="outline" size="icon" onClick={() => handleDimensionChange('height', selections.height + 50)}><Plus/></Button></div></div></div> },
        { title: '6. Krāsa', description: 'Izvēlieties krāsu savai konstrukcijai.', content: <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{colors.map(color => (<Card key={color.id} onClick={() => handleSelect('color', color.id)} className={`cursor-pointer transition-all ${selections.color === color.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardContent className="p-4 flex flex-col items-center justify-center gap-4"><div className="w-24 h-24 rounded-full border-4" style={{ backgroundColor: color.colorCode, borderColor: selections.color === color.id ? 'hsl(var(--primary))' : color.colorCode }}></div><p className="font-semibold text-center">{color.name}</p></CardContent></Card>))}</div> },
        { title: '7. Stikla pakete', description: 'Izvēlieties stikla paketi ar atbilstošu siltuma un skaņas izolāciju.', content: <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{glassPackages.map(pkg => (<Card key={pkg.id} onClick={() => handleSelect('glassPackage', pkg.id)} className={`cursor-pointer transition-all flex flex-col ${selections.glassPackage === pkg.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}><CardHeader><CardTitle>{pkg.name}</CardTitle><CardDescription>{pkg.description}</CardDescription></CardHeader><CardContent className="flex-grow flex items-center justify-center"><p className="text-2xl font-bold text-primary">{pkg.extraPricePerM2 > 0 ? `+${pkg.extraPricePerM2.toFixed(2)} €/m²` : 'Iekļauts'}</p></CardContent></Card>))}</div> },
        { title: '8. Aprīkojums un Pakalpojumi', description: 'Pievienojiet papildu aprīkojumu un nepieciešamos pakalpojumus.', content: <div className="space-y-4">{accessories.map(acc => (<div key={acc.id} className="flex items-center space-x-4 rounded-md border p-4"><Checkbox id={acc.id} onCheckedChange={(checked) => handleAccessoryToggle(acc.id, checked as boolean)} checked={!!selections.accessories[acc.id]} /><Label htmlFor={acc.id} className="flex-grow text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{acc.name}</Label><p className="text-sm font-semibold">+ {acc.pricePerUnit.toFixed(2)} €</p></div>))}</div> },
        { title: '9. Kopsavilkums un Cena', description: 'Pārbaudiet savu pasūtījumu un uzziniet aptuveno cenu.', content: (() => { const summary = getSummary(); return <div className="grid grid-cols-1 md:grid-cols-2 gap-8"><div><h3 className="text-lg font-semibold mb-4">Jūsu izvēles:</h3><div className="space-y-3">{summary.items.map(item => (<div key={item.label} className="flex justify-between items-center text-sm pb-2 border-b"><span className="text-muted-foreground">{item.label}:</span><span className="font-semibold text-right">{item.value}</span></div>))}</div></div><div className="rounded-lg bg-secondary/50 p-6 flex flex-col justify-center">{!calculationResult && <div className="flex flex-col items-center justify-center gap-4 text-center"><p>Lai saņemtu cenas piedāvājumu, nospiediet pogu zemāk.</p><Button onClick={handleCalculatePrice} disabled={isLoading}>{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aprēķināt cenu</Button></div>}{isLoading && <div className="flex items-center justify-center h-full"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>}{calculationResult && <div><h3 className="text-lg font-semibold mb-4">Aptuvenā cena:</h3><div className="space-y-2"><div className="flex justify-between text-muted-foreground"><span>Pamatcena:</span><span>{calculationResult.basePrice.toFixed(2)} {calculationResult.currency}</span></div>{calculationResult.accessoriesBreakdown.map((item:any) => <div key={item.id} className="flex justify-between text-muted-foreground text-sm pl-4"><span>{item.name}:</span><span>+ {item.line.toFixed(2)} {calculationResult.currency}</span></div>)}<Separator className="my-2 bg-border" /><div className="flex justify-between text-muted-foreground"><span>Cena bez PVN:</span><span>{calculationResult.subtotal.toFixed(2)} {calculationResult.currency}</span></div><div className="flex justify-between text-muted-foreground"><span>PVN {calculationResult.vatPercent}%:</span><span>{calculationResult.vat.toFixed(2)} {calculationResult.currency}</span></div><Separator className="my-2 bg-border" /><div className="flex justify-between text-2xl font-bold text-primary"><span>Kopā:</span><span>{calculationResult.totalWithVat.toFixed(2)} {calculationResult.currency}</span></div></div><p className="text-xs text-muted-foreground mt-4">*Šī ir aptuvena cena. Mūsu menedžeris sazināsies ar jums, lai precizētu detaļas un gala cenu.</p></div>}</div></div>; })() }
    ];

    const steps = selections.customerId ? allSteps.slice(1) : [customerStep];
    const activeStep = selections.customerId ? currentStep : 0;
    const totalSteps = selections.customerId ? allSteps.length -1 : 1;
    const progress = ((activeStep + 1) / totalSteps) * 100;

    const nextStep = () => {
        if (!selections.customerId) return;
        if (currentStep === 2 && selections.division !== '1' && selections.division !== '2') {
             setCurrentStep(currentStep + 2);
        } else if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };
    const prevStep = () => {
        if (currentStep === 4 && selections.division !== '1' && selections.division !== '2') {
            setCurrentStep(currentStep - 2);
        } else if (currentStep > 0) {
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

    

    

    

