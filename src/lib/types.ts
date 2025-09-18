
export interface WindowFrame {
  width: number; // mm
  height: number; // mm
  profile: string;
  color: string;
  glassType: string;
  hasMosquitoNet: boolean;
  accessories: string[];
}

export interface Sash {
  id: string;
  x: number; // percentage of frame width
  y: number; // percentage of frame height
  width: number; // percentage of frame width
  height: number; // percentage of frame height
  openingType: 'fixed' | 'tilt' | 'tilt-turn' | 'sliding';
  color: string;
  glassType: string;
  hasMosquitoNet: boolean;
}

export interface WindowDesign {
  frame: WindowFrame;
  sashes: Sash[];
  // Installation-specific properties
  installationConstraints: {
    wallThickness: number;
    roughOpeningSize: { width: number; height: number };
    structuralLimitations: string[];
    accessibilityRequirements: string[];
    buildingCodeCompliance: string[];
    unevenWalls: boolean;
    outOfSquare: boolean;
    moistureIssues: boolean;
    insulationRequirements: boolean;
  };
  workflowIntegration: {
    preInstallationChecklist: string[];
    installationSteps: string[];
    toolsRequired: string[];
    crewSize: number;
    timeEstimate: number;
  };
}

export interface PriceBreakdown {
  frame: {
    profile: number;
    glass: number;
    color: number;
    mosquitoNet: number;
    accessories: { [key: string]: number };
  };
  sashes: {
    [sashId: string]: {
      profile: number;
      glass: number;
      color: number;
      mosquitoNet: number;
      openingMechanism: number;
    };
  };
  subtotal: number;
  vat: number;
  total: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string; // m2, m, piece, etc.
  category: 'profile' | 'glass' | 'accessory' | 'mechanism';
}

export interface Preset {
  id: string;
  name: string;
  type: 'window' | 'door' | 'sliding-door';
  category: 'standard' | 'premium' | 'luxury';
  description: string;
  imageUrl: string;
  frame: {
    width: number;
    height: number;
    profile: string;
    defaultColor: string;
  };
  defaultSashes: Partial<Sash>[];
  recommendedGlass: string;
  recommendedAccessories: string[];
  priceRange: {
    min: number;
    max: number;
  };
}

export interface AISuggestion {
  id: string;
  title: string;
  description: string;
  changes: Partial<WindowDesign>;
  estimatedSavings?: number;
  estimatedEfficiencyImprovement?: number;
  complexity: 'low' | 'medium' | 'high';
}

export interface ThermalProperties {
  uValue: number;
  soundReduction: number;
  lightTransmittance: number;
  energyEfficiency: 'A' | 'B' | 'C' | 'D' | 'E';
}

export interface InstallationFocusedDragDrop {
  precisionTools: {
    laserGuides: boolean;
    levelIndicators: boolean;
    plumbLines: boolean;
    measurementTape: boolean;
  };
  installationSnapping: {
    toWall: boolean;
    toFloor: boolean;
    toCeiling: boolean;
    toExistingOpenings: boolean;
    toBuildingGrid: boolean;
  };
  installationConstraints: {
    wallThickness: number;
    roughOpeningSize: { width: number; height: number };
    structuralLimitations: string[];
    accessibilityRequirements: string[];
    buildingCodeCompliance: string[];
  };
  workflowIntegration: {
    preInstallationChecklist: string[];
    installationSteps: string[];
    toolsRequired: string[];
    crewSize: number;
    timeEstimate: number; // minutes
  };
  siteAdaptations: {
    unevenWalls: boolean;
    outOfSquare: boolean;
    moistureIssues: boolean;
    insulationRequirements: boolean;
  };
}

// Frame template system with pre-configured designs
export interface FrameTemplate {
  id: string;
  name: string;
  type: 'window' | 'door' | 'sliding-door';
  category: 'standard' | 'custom';
  description: string;
  imageUrl: string;
  defaultSize: { width: number; height: number };
  frameProfile: string;
  divisionPattern: DivisionPattern[];
  recommendedSashSizes: SashTemplate[];
  installationNotes: string[];
}

export interface DivisionPattern {
  type: 'horizontal' | 'vertical' | 'grid';
  divisions: number;
  sizes: number[]; // percentages or fixed measurements
  fixedMullions: boolean;
}

export interface SashTemplate {
  id: string;
  name: string;
  width: number; // mm or percentage
  height: number; // mm or percentage
  openingType: 'fixed' | 'tilt' | 'tilt-turn' | 'sliding';
  defaultPosition: { x: number; y: number }; // percentages
  maxSize: { width: number; height: number };
  minSize: { width: number; height: number };
  commonApplications: string[];
}
