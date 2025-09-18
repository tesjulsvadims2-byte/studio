
import React from 'react';
import { PriceBreakdown, WindowDesign, Product } from '@/lib/types';
import QuotePanel from './quote-panel'; // Assuming the original quote panel is in the same directory

const calculateInstallationCost = (design: WindowDesign) => {
  const baseCost = 150; // Base installation cost
  let complexitySurcharge = 0;
  let materialsCost = 0;
  const notes: string[] = [];
  
  if (design.installationConstraints.outOfSquare) {
    complexitySurcharge += 50;
    notes.push("Out of square opening requires additional shimming");
  }
  
  if (design.installationConstraints.unevenWalls) {
    complexitySurcharge += 75;
    notes.push("Uneven walls require additional leveling");
  }
  
  if (design.installationConstraints.moistureIssues) {
    complexitySurcharge += 100;
    materialsCost += 45;
    notes.push("Moisture issues require additional waterproofing materials");
  }
  
  if (design.installationConstraints.insulationRequirements) {
    materialsCost += 60;
    notes.push("Additional insulation required around opening");
  }
  
  const sizeFactor = (design.frame.width * design.frame.height) / 1000000; // m²
  
  const total = baseCost + (baseCost * sizeFactor) + complexitySurcharge + materialsCost;
  
  return {
    base: baseCost,
    complexitySurcharge,
    materials: materialsCost,
    total,
    notes
  };
};

interface InstallationQuotePanelProps {
  design: WindowDesign;
  priceBreakdown: PriceBreakdown;
  products: Product[];
  onGenerateInvoice: () => void;
  onSaveTemplate: () => void;
  isLoading: boolean;
}

const InstallationQuotePanel: React.FC<InstallationQuotePanelProps> = ({
  design,
  priceBreakdown,
  products,
  onGenerateInvoice,
  onSaveTemplate,
  isLoading,
}) => {
  const installationCost = calculateInstallationCost(design);
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-full">
      <h2 className="text-xl font-semibold mb-4">Installation Quote</h2>
      
      <QuotePanel
        design={design}
        priceBreakdown={priceBreakdown}
        products={products}
        onGenerateInvoice={onGenerateInvoice}
        onSaveTemplate={onSaveTemplate}
        isLoading={isLoading}
      />
      
      <div className="mt-6 pt-6 border-t">
        <h3 className="font-medium text-lg mb-2">Installation Costs</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Base Installation</span>
            <span>€{installationCost.base.toFixed(2)}</span>
          </div>
          
          {installationCost.complexitySurcharge > 0 && (
            <div className="flex justify-between text-orange-600">
              <span>Complexity Surcharge</span>
              <span>+€{installationCost.complexitySurcharge.toFixed(2)}</span>
            </div>
          )}
          
          {installationCost.materials > 0 && (
            <div className="flex justify-between">
              <span>Installation Materials</span>
              <span>€{installationCost.materials.toFixed(2)}</span>
            </div>
          )}
          
          <div className="flex justify-between font-semibold border-t pt-2">
            <span>Total Installation</span>
            <span>€{installationCost.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      
      {installationCost.notes.length > 0 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <h4 className="font-medium text-yellow-800 mb-1">Installation Notes</h4>
          <ul className="text-sm text-yellow-700 list-disc list-inside">
            {installationCost.notes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default InstallationQuotePanel;
