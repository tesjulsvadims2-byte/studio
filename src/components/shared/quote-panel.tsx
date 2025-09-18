
import React from 'react';
import { PriceBreakdown, WindowDesign, Product } from '@/lib/types';

interface QuotePanelProps {
  design: WindowDesign;
  priceBreakdown: PriceBreakdown;
  products: Product[];
  onGenerateInvoice: () => void;
  onSaveTemplate: () => void;
  isLoading: boolean;
}

const QuotePanel: React.FC<QuotePanelProps> = ({
  design,
  priceBreakdown,
  products,
  onGenerateInvoice,
  onSaveTemplate,
  isLoading,
}) => {
  const getProductName = (id: string): string => {
    const product = products.find(p => p.id === id);
    return product ? product.name : id;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-full">
      <h2 className="text-xl font-semibold mb-4">Quote & Invoice</h2>
      
      <div className="mb-6">
        <h3 className="font-medium text-lg mb-2">Window Specifications</h3>
        <div className="text-sm space-y-1">
          <div>Dimensions: {design.frame.width}mm × {design.frame.height}mm</div>
          <div>Profile: {getProductName(design.frame.profile)}</div>
          <div>Glass: {getProductName(design.frame.glassType)}</div>
          <div>Sashes: {design.sashes.length}</div>
          {design.frame.accessories.length > 0 && (
            <div>Accessories: {design.frame.accessories.map(getProductName).join(', ')}</div>
          )}
        </div>
      </div>
      
      <div className="mb-6">
        <h3 className="font-medium text-lg mb-2">Price Breakdown</h3>
        
        <div className="mb-4">
          <h4 className="font-medium mb-1">Frame</h4>
          <div className="text-sm space-y-1 ml-2">
            <div className="flex justify-between">
              <span>Profile</span>
              <span>€{priceBreakdown.frame.profile.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Glass</span>
              <span>€{priceBreakdown.frame.glass.toFixed(2)}</span>
            </div>
            {priceBreakdown.frame.color > 0 && (
              <div className="flex justify-between">
                <span>Color Premium</span>
                <span>€{priceBreakdown.frame.color.toFixed(2)}</span>
              </div>
            )}
            {priceBreakdown.frame.mosquitoNet > 0 && (
              <div className="flex justify-between">
                <span>Mosquito Net</span>
                <span>€{priceBreakdown.frame.mosquitoNet.toFixed(2)}</span>
              </div>
            )}
            {Object.entries(priceBreakdown.frame.accessories).map(([id, cost]) => (
              <div key={id} className="flex justify-between">
                <span>{getProductName(id)}</span>
                <span>€{cost.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
        
        {Object.entries(priceBreakdown.sashes).map(([sashId, sashCosts]) => {
          const sash = design.sashes.find(s => s.id === sashId);
          if (!sash) return null;
          
          return (
            <div key={sashId} className="mb-4">
              <h4 className="font-medium mb-1">Sash {sashId.slice(-4)} ({sash.openingType})</h4>
              <div className="text-sm space-y-1 ml-2">
                <div className="flex justify-between">
                  <span>Profile & Glass</span>
                  <span>€{(sashCosts.profile + sashCosts.glass).toFixed(2)}</span>
                </div>
                {sashCosts.color > 0 && (
                  <div className="flex justify-between">
                    <span>Color Premium</span>
                    <span>€{sashCosts.color.toFixed(2)}</span>
                  </div>
                )}
                {sashCosts.mosquitoNet > 0 && (
                  <div className="flex justify-between">
                    <span>Mosquito Net</span>
                    <span>€{sashCosts.mosquitoNet.toFixed(2)}</span>
                  </div>
                )}
                {sashCosts.openingMechanism > 0 && (
                  <div className="flex justify-between">
                    <span>Opening Mechanism</span>
                    <span>€{sashCosts.openingMechanism.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        
        <div className="border-t pt-2 mt-4">
          <div className="flex justify-between font-medium">
            <span>Subtotal</span>
            <span>€{priceBreakdown.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>VAT (21%)</span>
            <span>€{priceBreakdown.vat.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-semibold text-lg mt-2">
            <span>Total</span>
            <span>€{priceBreakdown.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <button
          onClick={onSaveTemplate}
          disabled={isLoading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md disabled:opacity-50"
        >
          Save Template
        </button>
        <button
          onClick={onGenerateInvoice}
          disabled={isLoading}
          className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-md disabled:opacity-50"
        >
          Generate Invoice
        </button>
      </div>
    </div>
  );
};

export default QuotePanel;
