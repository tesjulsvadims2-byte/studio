
import React from 'react';

interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onColorChange }) => {
  const colors = [
    { name: 'White', value: '#ffffff' },
    { name: 'Brown', value: '#8B4513' },
    { name: 'Black', value: '#000000' },
    { name: 'Gray', value: '#808080' },
    { name: 'Beige', value: '#F5F5DC' },
  ];

  return (
    <div className="grid grid-cols-5 gap-2">
      {colors.map(color => (
        <div
          key={color.value}
          className={`w-8 h-8 rounded-full cursor-pointer border-2 ${
            selectedColor === color.value ? 'border-blue-500' : 'border-gray-300'
          }`}
          style={{ backgroundColor: color.value }}
          onClick={() => onColorChange(color.value)}
          title={color.name}
        />
      ))}
    </div>
  );
};

export default ColorPicker;
