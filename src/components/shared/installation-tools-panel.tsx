
import React from 'react';
import { WindowDesign } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface InstallationToolsPanelProps {
  design: WindowDesign;
  onDesignChange: (design: WindowDesign) => void;
}

const InstallationToolsPanel: React.FC<InstallationToolsPanelProps> = ({
  design,
  onDesignChange,
}) => {
  const handleConstraintChange = (key: string, value: any) => {
    onDesignChange({
      ...design,
      installationConstraints: {
        ...design.installationConstraints,
        [key]: value,
      },
    });
  };

  const handleRoughOpeningChange = (dimension: 'width' | 'height', value: number) => {
    onDesignChange({
      ...design,
      installationConstraints: {
        ...design.installationConstraints,
        roughOpeningSize: {
          ...design.installationConstraints.roughOpeningSize,
          [dimension]: value,
        },
      },
    });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="font-semibold mb-3 text-lg">Installation Tools</h3>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="wallThickness">Wall Thickness (mm)</Label>
          <Input
            id="wallThickness"
            type="number"
            value={design.installationConstraints.wallThickness}
            onChange={(e) => handleConstraintChange('wallThickness', parseInt(e.target.value) || 0)}
            min="50"
            max="500"
          />
        </div>
        
        <div>
          <Label htmlFor="roughOpeningWidth">Rough Opening Width (mm)</Label>
          <Input
            id="roughOpeningWidth"
            type="number"
            value={design.installationConstraints.roughOpeningSize.width}
            onChange={(e) => handleRoughOpeningChange('width', parseInt(e.target.value) || 0)}
            min={design.frame.width + 50}
            max={design.frame.width + 200}
          />
        </div>
        
        <div>
          <Label htmlFor="roughOpeningHeight">Rough Opening Height (mm)</Label>
          <Input
            id="roughOpeningHeight"
            type="number"
            value={design.installationConstraints.roughOpeningSize.height}
            onChange={(e) => handleRoughOpeningChange('height', parseInt(e.target.value) || 0)}
            min={design.frame.height + 50}
            max={design.frame.height + 200}
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Checkbox
            id="outOfSquare"
            checked={design.installationConstraints.outOfSquare}
            onCheckedChange={(checked) => handleConstraintChange('outOfSquare', checked)}
          />
          <Label htmlFor="outOfSquare">Out of Square Opening</Label>
        </div>
        
        <div className="flex items-center space-x-2">
          <Checkbox
            id="unevenWalls"
            checked={design.installationConstraints.unevenWalls}
            onCheckedChange={(checked) => handleConstraintChange('unevenWalls', checked)}
          />
          <Label htmlFor="unevenWalls">Uneven Walls</Label>
        </div>
      </div>
    </div>
  );
};

export default InstallationToolsPanel;
