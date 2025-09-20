
export type Customer = {
  id: string;
  name?: string; // Made optional
  email?: string; // Made optional
  phone?: string; // Added optional phone
  address: string; // Added mandatory address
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

export type QuoteItem = {
  id: string;
  image: string;
  description: Record<string, string>;
  sashDimensions: Record<string, number>;
  width: number;
  height: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  fullSelections: any;
  divisionConfig: any;
  priceBreakdown?: { name: string; cost: number }[];
};

export type Quote = {
  id:string;
  customerId: string | { id: string }; // Can be string or DocumentReference-like object
  customerName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Pending';
  createdAt: string;
  items: {
    description: string;
    quantity: number;
    price: number;
    total?: number;
    details?: any;
    priceBreakdown?: { name: string; cost: number }[];
  }[];
  paid?: boolean;
  paidAt?: string;
  invoiceUrl?: string;
  invoiceId?: string;
};

export type Invoice = {
  id: string;
  quoteId: string;
  customerId: string;
  businessSettingsSnapshot: any;
  customerSnapshot: any;
  quoteItems: QuoteItem[];
  discount: number;
  vatRate: number;
  subtotal: number;
  total: number;
  invoiceNumber: string;
  createdAt: any; // serverTimestamp
  pdfUrl: string | null;
}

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
