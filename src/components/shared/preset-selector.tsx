
import React from 'react';
import { Preset } from '@/lib/types';
import Image from 'next/image';

interface PresetSelectorProps {
  presets: Preset[];
  onPresetSelect: (preset: Preset) => void;
  selectedType: 'window' | 'door' | 'sliding-door' | 'all';
}

const PresetSelector: React.FC<PresetSelectorProps> = ({
  presets,
  onPresetSelect,
  selectedType
}) => {
  const filteredPresets = selectedType === 'all' 
    ? presets 
    : presets.filter(p => p.type === selectedType);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'window': return '🪟';
      case 'door': return '🚪';
      case 'sliding-door': return '↔️';
      default: return '📦';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'standard': return 'bg-green-100 text-green-800';
      case 'premium': return 'bg-blue-100 text-blue-800';
      case 'luxury': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredPresets.map(preset => (
        <div
          key={preset.id}
          className="border rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onPresetSelect(preset)}
        >
          <div className="relative h-48 bg-gray-100">
            <Image
              src={preset.imageUrl}
              alt={preset.name}
              layout="fill"
              className="object-cover"
            />
            <div className="absolute top-2 right-2 bg-white rounded-full w-8 h-8 flex items-center justify-center text-lg shadow">
              {getTypeIcon(preset.type)}
            </div>
            <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(preset.category)}`}>
              {preset.category}
            </div>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-1">{preset.name}</h3>
            <p className="text-sm text-gray-600 mb-3 h-10">{preset.description}</p>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">
                {preset.frame.width}×{preset.frame.height}mm
              </span>
              <span className="font-semibold">
                €{preset.priceRange.min} - €{preset.priceRange.max}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PresetSelector;
