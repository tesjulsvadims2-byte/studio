
export interface Profile {
    id: string;
    name: string;
    description: string;
    basePricePerM2: number;
    uw: number;
    depth: number;
    active?: boolean;
    availableExteriorColors: string[];
    availableInteriorColors: string[];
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
