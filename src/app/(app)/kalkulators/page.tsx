
"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Placeholder data based on your screenshots
const constructionTypes = [
    { id: 'logi', name: 'Logi', imageUrl: 'https://picsum.photos/seed/kalk-logi/100/120', imageHint: "pvc window" },
    { id: 'durvis', name: 'Durvis', imageUrl: 'https://picsum.photos/seed/kalk-durvis/100/120', imageHint: "pvc door" },
    { id: 'balkona', name: 'Balkona bloks', imageUrl: 'https://picsum.photos/seed/kalk-balkon/100/120', imageHint: "balcony door" },
];

const profiles = [
    { id: 'brillant', name: 'Brillant 80', imageUrl: 'https://picsum.photos/seed/kalk-brillant/150/150', imageHint: "window profile", description: 'Siltuma koeficients Uw=0.9, Stikla paketes biezums - 44 mm, Sistēmas dziļums - 70 mm, Kameras - 5, Blīvējums - 2' },
    { id: 'synego', name: 'Synego 80', imageUrl: 'https://picsum.photos/seed/kalk-synego/150/150', imageHint: "window cross-section", description: 'Siltuma koeficients Uw=0.78, Stikla paketes biezums - 51 mm, Sistēmas dziļums - 80 mm, Kameras - 7, Blīvējums - 3' },
    { id: 'bluenergy', name: 'BluEnergy T', imageUrl: 'https://picsum.photos/seed/kalk-bluenergy/150/150', imageHint: "pvc profile", description: 'Siltuma koeficients Uw=0.74, Stikla paketes biezums - 55 mm, Sistēmas dziļums - 93 mm, Kameras - 7, Blīvējums - 3' },
];

const divisions = [
    { id: '1', imageUrl: 'https://picsum.photos/seed/div-1/150/150', imageHint: "single window" },
    { id: '2', imageUrl: 'https://picsum.photos/seed/div-2/150/150', imageHint: "tall window" },
    { id: '3', imageUrl: 'https://picsum.photos/seed/div-3/150/150', imageHint: "small window" },
    { id: '4', imageUrl: 'https://picsum.photos/seed/div-4/150/150', imageHint: "double window" },
    { id: '5', imageUrl: 'https://picsum.photos/seed/div-5/150/150', imageHint: "triple window" },
    { id: '6', imageUrl: 'https://picsum.photos/seed/div-6/150/150', imageHint: "four panel window" },
];

const openingTypes = [
    { id: 'neatverams', name: 'Neatverams', imageUrl: 'https://picsum.photos/seed/open-1/150/150', imageHint: "fixed window" },
    { id: 'atverams', name: 'Atverams', imageUrl: 'https://picsum.photos/seed/open-2/150/150', imageHint: "casement window" },
    { id: 'verams', name: 'Verams no augšas', imageUrl: 'https://picsum.photos/seed/open-3/150/150', imageHint: "awning window" },
    { id: 'bidams', name: 'Bīdāms', imageUrl: 'https://picsum.photos/seed/open-4/150/150', imageHint: "sliding window" },
];

const colors = [
    { id: 'balta', name: 'Balta', colorCode: '#FFFFFF' },
    { id: 'antracits', name: 'Antracīts', colorCode: '#383E42' },
    { id: 'zelta-ozols', name: 'Zelta Ozols', colorCode: '#B8860B' },
    { id: 'rieksts', name: 'Rieksts', colorCode: '#6F4E37' },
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
    });

    const handleSelect = (key: string, value: any) => {
        setSelections(prev => ({...prev, [key]: value}));
    }

    const handleDimensionChange = (key: 'width' | 'height', value: number) => {
        if(value >= 500) {
            handleSelect(key, value);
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
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                     {divisions.map(division => (
                        <Card 
                            key={division.id}
                            onClick={() => handleSelect('division', division.id)}
                             className={`cursor-pointer transition-all flex items-center justify-center p-4 min-h-[180px] ${selections.division === division.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                           <Image src={division.imageUrl} alt={`Division ${division.id}`} width={200} height={100} data-ai-hint={division.imageHint} className="max-w-full h-auto" />
                        </Card>
                    ))}
                 </div>
            )
        },
        {
            title: '4. Vēršanās veids',
            description: 'Izvēlieties vēršanās veidu savai konstrukcijai!',
            content: (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {openingTypes.map(type => (
                        <Card 
                            key={type.id} 
                            onClick={() => handleSelect('openingType', type.id)}
                            className={`cursor-pointer transition-all ${selections.openingType === type.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}
                        >
                            <CardContent className="p-4 flex flex-col items-center justify-center gap-4">
                                <Image src={type.imageUrl} alt={type.name} width={150} height={150} data-ai-hint={type.imageHint} />
                                <p className="font-semibold text-center">{type.name}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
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
        }
    ];

    const progress = ((currentStep + 1) / steps.length) * 100;

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    }

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    }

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
                <CardContent>
                   {steps[currentStep].content}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Atpakaļ
                    </Button>
                    <Button onClick={nextStep} disabled={currentStep === steps.length - 1}>
                        Tālāk <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

    