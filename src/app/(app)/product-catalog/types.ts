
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

export interface BusinessSettings {
    companyName: string;
    address: string;
    vatNumber: string;
    bankDetails: string;
    phone: string;
    email: string;
    logoUrl?: string;
}
