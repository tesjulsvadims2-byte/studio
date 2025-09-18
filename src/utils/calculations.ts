
import { WindowDesign, PriceBreakdown, Product } from '../lib/types';

export const calculateArea = (width: number, height: number): number => {
  return (width / 1000) * (height / 1000); // Convert mm to m and calculate area
};

export const calculatePrice = (
  design: WindowDesign,
  products: Product[]
): PriceBreakdown => {
  let subtotal = 0;
  const breakdown: PriceBreakdown = {
    frame: {
      profile: 0,
      glass: 0,
      color: 0,
      mosquitoNet: 0,
      accessories: {},
    },
    sashes: {},
    subtotal: 0,
    vat: 0,
    total: 0,
  };

  // Calculate frame area
  const frameArea = calculateArea(design.frame.width, design.frame.height);
  
  // Frame costs
  const frameProfile = products.find(p => p.id === design.frame.profile);
  if (frameProfile) {
    breakdown.frame.profile = frameProfile.price * frameArea;
    subtotal += breakdown.frame.profile;
  }
  
  const frameGlass = products.find(p => p.id === design.frame.glassType);
  if (frameGlass) {
    breakdown.frame.glass = frameGlass.price * frameArea;
    subtotal += breakdown.frame.glass;
  }
  
  // Frame color premium (if not white)
  if (design.frame.color !== '#ffffff') {
    breakdown.frame.color = 15 * frameArea; // €15/m² premium for colored frames
    subtotal += breakdown.frame.color;
  }
  
  // Frame mosquito net
  if (design.frame.hasMosquitoNet) {
    const perimeter = (design.frame.width + design.frame.height) * 2 / 1000; // in meters
    breakdown.frame.mosquitoNet = 25 * perimeter; // €25 per meter
    subtotal += breakdown.frame.mosquitoNet;
  }
  
  // Frame accessories
  design.frame.accessories.forEach(accessoryId => {
    const accessory = products.find(p => p.id === accessoryId);
    if (accessory) {
      let accessoryCost = accessory.price;
      if (accessory.unit === 'm') {
        const perimeter = (design.frame.width + design.frame.height) * 2 / 1000;
        accessoryCost = accessory.price * perimeter;
      } else if (accessory.unit === 'm2') {
        accessoryCost = accessory.price * frameArea;
      }
      
      breakdown.frame.accessories[accessoryId] = accessoryCost;
      subtotal += accessoryCost;
    }
  });
  
  // Sash costs
  design.sashes.forEach(sash => {
    const sashArea = calculateArea(
      (sash.width / 100) * design.frame.width,
      (sash.height / 100) * design.frame.height
    );
    
    breakdown.sashes[sash.id] = {
      profile: 0,
      glass: 0,
      color: 0,
      mosquitoNet: 0,
      openingMechanism: 0,
    };
    
    // Sash profile (proportional to area)
    if (frameProfile) {
      breakdown.sashes[sash.id].profile = frameProfile.price * sashArea;
      subtotal += breakdown.sashes[sash.id].profile;
    }
    
    // Sash glass
    if (frameGlass) {
      breakdown.sashes[sash.id].glass = frameGlass.price * sashArea;
      subtotal += breakdown.sashes[sash.id].glass;
    }
    
    // Sash color premium
    if (sash.color !== '#ffffff') {
      breakdown.sashes[sash.id].color = 15 * sashArea;
      subtotal += breakdown.sashes[sash.id].color;
    }
    
    // Sash mosquito net
    if (sash.hasMosquitoNet) {
      const sashPerimeter = (
        (sash.width / 100) * design.frame.width + 
        (sash.height / 100) * design.frame.height
      ) * 2 / 1000;
      breakdown.sashes[sash.id].mosquitoNet = 20 * sashPerimeter; // €20 per meter
      subtotal += breakdown.sashes[sash.id].mosquitoNet;
    }
    
    // Opening mechanism cost
    let mechanismCost = 0;
    switch (sash.openingType) {
      case 'fixed':
        mechanismCost = 0;
        break;
      case 'tilt':
        mechanismCost = 45;
        break;
      case 'tilt-turn':
        mechanismCost = 85;
        break;
      case 'sliding':
        mechanismCost = 120;
        break;
    }
    breakdown.sashes[sash.id].openingMechanism = mechanismCost;
    subtotal += mechanismCost;
  });
  
  // Calculate VAT and total
  const vatRate = 0.21; // 21% VAT
  const vat = subtotal * vatRate;
  const total = subtotal + vat;
  
  breakdown.subtotal = subtotal;
  breakdown.vat = vat;
  breakdown.total = total;
  
  return breakdown;
};
