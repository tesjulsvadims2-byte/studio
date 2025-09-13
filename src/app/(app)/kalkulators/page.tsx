"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Minus, Plus, Send } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

// Placeholder data based on your screenshots
const constructionTypes = [
    { id: 'logi', name: 'Logi', imageUrl: '/placeholders/window.png', imageHint: "pvc window" },
    { id: 'durvis', name: 'Durvis', imageUrl: '/placeholders/door.png', imageHint: "pvc door" },
    { id: 'balkona', name: 'Balkona bloks', imageUrl: '/placeholders/balcony.png', imageHint: "balcony door" },
];

const profiles = [
    { id: 'brillant', name: 'Brillant 80', imageUrl: 'https://picsum.photos/seed/kalk-brillant/150/150', imageHint: "window profile", description: 'Siltuma koeficients Uw=0.9, Stikla paketes biezums - 44 mm, Sistēmas dziļums - 70 mm, Kameras - 5, Blīvējums - 2' },
    { id: 'synego', name: 'Synego 80', imageUrl: 'https://picsum.photos/seed/kalk-synego/150/150', imageHint: "window cross-section", description: 'Siltuma koeficients Uw=0.78, Stikla paketes biezums - 51 mm, Sistēmas dziļums - 80 mm, Kameras - 7, Blīvējums - 3' },
    { id: 'bluenergy', name: 'BluEnergy T', imageUrl: 'https://picsum.photos/seed/kalk-bluenergy/150/150', imageHint: "pvc profile", description: 'Siltuma koeficients Uw=0.74, Stikla paketes biezums - 55 mm, Sistēmas dziļums - 93 mm, Kameras - 7, Blīvējums - 3' },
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
        'neatverams': <><line x1="45" y1="75" x2="55" y2="75" {...plusStyle} /><line x1="50" y1="70" x2="50" y2="80" {...plusStyle} /></>,
        'atverams': <><path d="M 20 20 L 80 75 L 20 130" {...lineStyle} /><rect x="18" y="70" width="4" height="10" rx="1" fill="#718096" /></>,
        'verams': <><path d="M 20 130 L 50 20 L 80 130" {...lineStyle} /><rect x="48" y="18" width="4" height="10" rx="1" fill="#718096" transform="rotate(90 50 20)" /></>,
        'atverams-verams': <><path d="M 20 20 L 80 75 L 20 130" {...lineStyle} /><path d="M 20 130 L 50 20 L 80 130" {...lineStyle} /><rect x="18" y="70" width="4" height="10" rx="1" fill="#718096" /></>
    };

    const parts = type.split('_');
    
    if (parts.length === 1) { // Single sash
        return (
            <svg viewBox="0 0 100 150">
                <rect x="10" y="10" width="80" height="130" rx="3" {...frameStyle} />
                {iconParts[type]}
            </svg>
        );
    }

    if (parts.length === 2) { // Two sashes (top/bottom)
        const [top, bottom] = parts;
        return (
             <svg viewBox="0 0 100 150">
                {/* Main Frame */}
                <rect x="10" y="10" width="80" height="130" rx="3" {...frameStyle} />
                {/* Divider */}
                <line x1="10" y1="75" x2="90" y2="75" stroke="#A0AEC0" strokeWidth="4" />
                
                {/* Top Sash */}
                <g transform="translate(0, 5) scale(1, 0.45)">
                     <rect x="10" y="10" width="80" height="130" rx="3" fill="transparent" />
                     {iconParts[top]}
                </g>

                {/* Bottom Sash */}
                 <g transform="translate(0, 78) scale(1, 0.45)">
                     <rect x="10" y="10" width="80" height="130" rx="3" fill="transparent" />
                     {iconParts[bottom]}
                </g>
            </svg>
        )
    }

    return null;
}

const singleSashOpeningTypes = [
    { id: 'neatverams', name: 'Neatverams' },
    { id: 'atverams', name: 'Atverams' },
    { id: 'verams', name: 'Verams no augšas' },
    { id: 'atverams-verams', name: 'Atverams / Verams' },
];

const multiSashOpeningTypes = [
    { id: 'neatverams_neatverams', name: 'Augšā Fiksēts / Apakšā Fiksēts' },
    { id: 'neatverams_atverams-verams', name: 'Augšā Fiksēts / Apakšā Atv./Verams' },
    { id: 'verams_neatverams', name: 'Augšā Verams / Apakšā Fiksēts' },
    { id: 'verams_atverams-verams', name: 'Augšā Verams / Apakšā Atv./Verams' },
    { id: 'atverams-verams_neatverams', name: 'Augšā Atv./Verams / Apakšā Fiksēts' },
    { id: 'atverams-verams_atverams-verams', name: 'Augšā Atv./Verams / Apakšā Atv./Verams' },
];


const colors = [
    { id: 'balta', name: 'Balta', colorCode: '#FFFFFF' },
    { id: 'antracits', name: 'Antracīts', colorCode: '#383E42' },
    { id: 'zelta-ozols', name: 'Zelta Ozols', colorCode: '#B8860B' },
    { id: 'rieksts', name: 'Rieksts', colorCode: '#6F4E37' },
];

const glassPackages = [
    { id: 'standarta', name: 'Standarta Pakete (2 stikli)', description: '4-16Ar-4Sel, Ug = 1.1 W/m²K. Lieliska izvēle standarta vajadzībām.', price: 0 },
    { id: 'tris-stiklu', name: 'Trīs Stiklu Pakete', description: '4-18Ar-4-18Ar-4Sel, Ug = 0.5 W/m²K. Paaugstināta siltuma un skaņas izolācija.', price: 50 },
    { id: 'saules-aizsardzibas', name: 'Saules Aizsardzības Pakete', description: 'SunGuard SN 70/37, Ug = 1.0 W/m²K. Samazina telpu uzkaršanu vasarā.', price: 75 },
];

const accessories = [
    { id: 'palodze_arpuse', name: 'Palodze ārpusē (150mm)', price: 15 },
    { id: 'palodze_iekspuse', name: 'Palodze iekšpusē (250mm)', price: 20 },
    { id: 'moskitu_tikls', name: 'Moskītu tīkls', price: 35 },
    { id: 'zaluzijas', name: 'Žalūzijas', price: 60 },
    { id: 'montaza', name: 'Montāža', price: 150 },
    { id: 'apdare', name: 'Apdare', price: 120 },
    { id: 'buvgruzu_izvesana', name: 'Būvgružu izvešana', price: 50 },
];


type Step = {
    title: string;
    description: string;
    content: React.ReactNode;
};

export default function CalculatorPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [selections, setSelections] = useState<Record<string, any>>({
        width: 1200,
        height: 1500,
        accessories: {}
    });

    const handleSelect = (key: string, value: any) => {
        setSelections(prev => ({...prev, [key]: value}));
    }

    const handleAccessoryToggle = (id: string, checked: boolean) => {
        setSelections(prev => ({
            ...prev,
            accessories: {
                ...prev.accessories,
                [id]: checked
            }
        }));
    }

    const handleDimensionChange = (key: 'width' | 'height', value: number) => {
        if(value >= 500) {
            handleSelect(key, value);
        }
    }
    
    const getSummary = () => {
        const selectedConstruction = constructionTypes.find(c => c.id === selections.constructionType)?.name || 'N/A';
        const selectedProfile = profiles.find(p => p.id === selections.profile)?.name || 'N/A';
        const selectedDivision = selections.division ? `Tips ${selections.division}` : 'N/A';
        
        let selectedOpening = 'N/A';
        if (selections.openingType) {
            if (selections.division === '1') {
                selectedOpening = singleSashOpeningTypes.find(o => o.id === selections.openingType)?.name || 'N/A';
            } else if (selections.division === '2') {
                selectedOpening = multiSashOpeningTypes.find(o => o.id === selections.openingType)?.name || 'N/A';
            }
        }

        const selectedColor = colors.find(c => c.id === selections.color)?.name || 'N/A';
        const selectedGlass = glassPackages.find(g => g.id === selections.glassPackage)?.name || 'N/A';

        const selectedAccessories = accessories
            .filter(acc => selections.accessories[acc.id])
            .map(acc => acc.name);

        // Basic price calculation
        const area = (selections.width / 1000) * (selections.height / 1000);
        const profilePrice = profiles.find(p => p.id === selections.profile) ? 150 : 100; // placeholder
        const glassPrice = glassPackages.find(g => g.id === selections.glassPackage)?.price || 0;
        const accessoriesPrice = accessories.reduce((total, acc) => {
            return selections.accessories[acc.id] ? total + acc.price : total;
        }, 0);

        const basePrice = area * profilePrice + glassPrice + accessoriesPrice;
        const pvn = basePrice * 0.21;
        const totalPrice = basePrice + pvn;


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
            price: {
                base: basePrice.toFixed(2),
                pvn: pvn.toFixed(2),
                total: totalPrice.toFixed(2)
            }
        }
    }


    const steps: Step[] = [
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
                            <CardContent className="p-4 flex flex-col items-center justify-center gap-4">
                                <Image src={type.imageUrl} alt={type.name} width={100} height={120} data-ai-hint={type.imageHint} />
                                <p className="font-semibold text-center">{type.name}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
        },
        {
            title: '2. Profils',
            description: 'Izvēlieties profilus savai konstrukcijai!',
            content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {profiles.map(profile => (
                        <Card 
                            key={profile.id} 
                            onClick={() => handleSelect('profile', profile.id)}
                            className={`cursor-pointer transition-all ${selections.profile === profile.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardHeader>
                                <CardTitle>{profile.name}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center gap-4">
                                <Image src={profile.imageUrl} alt={profile.name} width={150} height={150} data-ai-hint={profile.imageHint} />
                                <p className="text-xs text-muted-foreground">{profile.description}</p>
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
                            onClick={() => {
                                handleSelect('division', division.id);
                                // Reset opening type when division changes
                                handleSelect('openingType', null); 
                            }}
                            className={`cursor-pointer transition-all flex items-center justify-center p-2 min-h-[120px] ${selections.division === division.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                           <DivisionIcon type={division.id} />
                        </Card>
                    ))}
                 </div>
            )
        },
        {
            title: '4. Vēršanās veids',
            description: 'Izvēlieties vēršanās veidu savai konstrukcijai!',
            content: (() => {
                let openingTypes = [];
                let gridCols = 'grid-cols-2 md:grid-cols-4';

                if (selections.division === '1') {
                    openingTypes = singleSashOpeningTypes;
                } else if (selections.division === '2') {
                    openingTypes = multiSashOpeningTypes;
                    gridCols = 'grid-cols-2 md:grid-cols-3';
                }

                if (openingTypes.length > 0) {
                    return (
                        <div className={`grid ${gridCols} gap-4`}>
                            {openingTypes.map(type => (
                                <Card 
                                    key={type.id} 
                                    onClick={() => handleSelect('openingType', type.id)}
                                    className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                                >
                                    <CardContent className="p-4 flex flex-col items-center justify-center gap-4">
                                        <div className="h-40 w-24 flex items-center justify-center">
                                            <OpeningIcon type={type.id} />
                                        </div>
                                        <p className="font-semibold text-center text-xs">{type.name}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    );
                }

                return (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                        <p className="text-lg font-semibold">Vēršanās veida izvēle šobrīd ir pieejama tikai noteiktiem dalījuma veidiem.</p>
                        <p>Lūdzu, izvēlieties citu dalījuma veidu, piemēram, pirmo vai otro.</p>
                    </div>
                );
            })()
        },
        {
            title: '5. Izmēri',
            description: 'Ievadiet nepieciešamos izmērus milimetros (mm).',
            content: (
                <div className="flex justify-center items-center gap-8 p-8">
                    <div className="flex flex-col gap-4 items-center">
                        <Label htmlFor="width" className="text-lg font-semibold">Platums (mm)</Label>
                        <div className="flex items-center gap-2">
                             <Button variant="outline" size="icon" onClick={() => handleDimensionChange('width', selections.width - 50)}><Minus/></Button>
                             <Input 
                                id="width" 
                                type="number"
                                value={selections.width}
                                onChange={e => handleDimensionChange('width', parseInt(e.target.value))}
                                className="w-32 text-center text-xl font-bold"
                                min={500}
                                step={50}
                             />
                             <Button variant="outline" size="icon" onClick={() => handleDimensionChange('width', selections.width + 50)}><Plus/></Button>
                        </div>
                    </div>
                     <div className="flex flex-col gap-4 items-center">
                        <Label htmlFor="height" className="text-lg font-semibold">Augstums (mm)</Label>
                         <div className="flex items-center gap-2">
                             <Button variant="outline" size="icon" onClick={() => handleDimensionChange('height', selections.height - 50)}><Minus/></Button>
                             <Input 
                                id="height" 
                                type="number"
                                value={selections.height}
                                onChange={e => handleDimensionChange('height', parseInt(e.target.value))}
                                className="w-32 text-center text-xl font-bold"
                                min={500}
                                step={50}
                             />
                             <Button variant="outline" size="icon" onClick={() => handleDimensionChange('height', selections.height + 50)}><Plus/></Button>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: '6. Krāsa',
            description: 'Izvēlieties krāsu savai konstrukcijai.',
            content: (
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {colors.map(color => (
                        <Card 
                            key={color.id} 
                            onClick={() => handleSelect('color', color.id)}
                            className={`cursor-pointer transition-all ${selections.color === color.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardContent className="p-4 flex flex-col items-center justify-center gap-4">
                                <div className="w-24 h-24 rounded-full border-4" style={{ backgroundColor: color.colorCode, borderColor: selections.color === color.id ? 'hsl(var(--primary))' : color.colorCode }}></div>
                                <p className="font-semibold text-center">{color.name}</p>
                            </CardContent>
                        </Card>
                    ))}
                 </div>
            )
        },
        {
            title: '7. Stikla pakete',
            description: 'Izvēlieties stikla paketi ar atbilstošu siltuma un skaņas izolāciju.',
            content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {glassPackages.map(pkg => (
                        <Card
                            key={pkg.id}
                            onClick={() => handleSelect('glassPackage', pkg.id)}
                            className={`cursor-pointer transition-all flex flex-col ${selections.glassPackage === pkg.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardHeader>
                                <CardTitle>{pkg.name}</CardTitle>
                                <CardDescription>{pkg.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow flex items-center justify-center">
                                <p className="text-2xl font-bold text-primary">+{pkg.price} €</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
        },
        {
            title: '8. Aprīkojums un Pakalpojumi',
            description: 'Pievienojiet papildu aprīkojumu un nepieciešamos pakalpojumus.',
            content: (
                <div className="space-y-4">
                    {accessories.map(acc => (
                        <div key={acc.id} className="flex items-center space-x-4 rounded-md border p-4">
                            <Checkbox 
                                id={acc.id} 
                                onCheckedChange={(checked) => handleAccessoryToggle(acc.id, checked as boolean)}
                                checked={selections.accessories[acc.id]}
                            />
                            <Label htmlFor={acc.id} className="flex-grow text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {acc.name}
                            </Label>
                            <p className="text-sm font-semibold">+ {acc.price.toFixed(2)} €</p>
                        </div>
                    ))}
                </div>
            )
        },
        {
            title: '9. Kopsavilkums un Cena',
            description: 'Pārbaudiet savu pasūtījumu un uzziniet aptuveno cenu.',
            content: (() => {
                const summary = getSummary();
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Jūsu izvēles:</h3>
                            <div className="space-y-3">
                                {summary.items.map(item => (
                                    <div key={item.label} className="flex justify-between items-center text-sm pb-2 border-b">
                                        <span className="text-muted-foreground">{item.label}:</span>
                                        <span className="font-semibold text-right">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="rounded-lg bg-secondary/50 p-6 flex flex-col justify-center">
                            <h3 className="text-lg font-semibold mb-4">Aptuvenā cena:</h3>
                            <div className="space-y-2">
                                 <div className="flex justify-between text-muted-foreground">
                                    <span>Cena bez PVN:</span>
                                    <span>{summary.price.base} €</span>
                                 </div>
                                  <div className="flex justify-between text-muted-foreground">
                                    <span>PVN 21%:</span>
                                    <span>{summary.price.pvn} €</span>
                                 </div>
                                 <Separator className="my-2 bg-border" />
                                 <div className="flex justify-between text-2xl font-bold text-primary">
                                    <span>Kopā:</span>
                                    <span>{summary.price.total} €</span>
                                 </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-4">*Šī ir aptuvena cena. Mūsu menedžeris sazināsies ar jums, lai precizētu detaļas un gala cenu.</p>
                        </div>
                    </div>
                )
            })()
        }
    ];

    const progress = ((currentStep + 1) / steps.length) * 100;

    const nextStep = () => {
        // When moving from step 3 (Dalijuma veids), if the selected division is not 1 or 2, skip step 4
        if (currentStep === 2 && selections.division !== '1' && selections.division !== '2') {
             setCurrentStep(currentStep + 2);
        } else if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    }

    const prevStep = () => {
        // When moving back from step 5, if the previous selection was not 1 or 2, skip step 4
         if (currentStep === 4 && selections.division !== '1' && selections.division !== '2') {
             setCurrentStep(currentStep - 2);
        } else if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    }

    const isFinalStep = currentStep === steps.length - 1;


    return (
        <div className="space-y-6">
            <PageHeader title="Logu Kalkulators" description="Izveidojiet savu logu un durvju pasūtījumu, veicot tikai dažus soļus." />

            <Card>
                <CardHeader>
                   <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>{steps[currentStep].title}</CardTitle>
                            <CardDescription>{steps[currentStep].description}</CardDescription>
                        </div>
                        <div className="text-right">
                           <p className="text-sm font-medium">Solis {currentStep + 1} no {steps.length}</p>
                           <Progress value={progress} className="w-48 mt-1" />
                        </div>
                   </div>
                </CardHeader>
                <CardContent className="min-h-[400px]">
                   {steps[currentStep].content}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Atpakaļ
                    </Button>
                    {isFinalStep ? (
                        <Button>
                           Sūtīt pieteikumu <Send className="ml-2 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button onClick={nextStep}>
                            Tālāk <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
