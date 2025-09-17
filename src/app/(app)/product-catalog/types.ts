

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
    glassOptions: GlassPackage[];
    createdAt: string;
}

export interface GlassPackage {
    id: string;
    name: string;
    extraPricePerM2: number;
    ug: number;
    profileName?: string; // Optional: to show which profile it belongs to
    profileId?: string;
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
    
