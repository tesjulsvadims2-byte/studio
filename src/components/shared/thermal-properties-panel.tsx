
import React from 'react';
import { ThermalProperties } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface ThermalPropertiesPanelProps {
  properties: ThermalProperties | null;
  isLoading: boolean;
}

const ThermalPropertiesPanel: React.FC<ThermalPropertiesPanelProps> = ({
  properties,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-md space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (!properties) {
    return null; // Don't show the panel if there are no properties to display
  }

  const getEfficiencyColor = (rating: string) => {
    switch (rating) {
      case 'A': return 'text-green-600 bg-green-100';
      case 'B': return 'text-blue-600 bg-blue-100';
      case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-orange-600 bg-orange-100';
      case 'E': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-3">Thermal Properties</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-3 rounded-lg text-center">
          <div className="text-sm text-gray-500">U-Value</div>
          <div className="text-xl font-semibold">{properties.uValue} <span className="text-sm">W/m²K</span></div>
        </div>
        
        <div className="bg-gray-50 p-3 rounded-lg text-center">
          <div className="text-sm text-gray-500">Sound Reduction</div>
          <div className="text-xl font-semibold">{properties.soundReduction} <span className="text-sm">dB</span></div>
        </div>
        
        <div className="bg-gray-50 p-3 rounded-lg text-center">
          <div className="text-sm text-gray-500">Light Transmittance</div>
          <div className="text-xl font-semibold">{(properties.lightTransmittance * 100).toFixed(0)}%</div>
        </div>
        
        <div className="bg-gray-50 p-3 rounded-lg text-center">
          <div className="text-sm text-gray-500">Energy Rating</div>
          <div className={`text-xl font-bold inline-block px-3 py-1 rounded-full mt-1 ${getEfficiencyColor(properties.energyEfficiency)}`}>
            {properties.energyEfficiency}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThermalPropertiesPanel;
