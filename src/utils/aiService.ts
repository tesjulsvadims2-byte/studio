
import { WindowDesign, AISuggestion, ThermalProperties } from '@/lib/types';

// Mock AI service - in a real implementation, this would call Vertex AI
export class AIService {
  static async analyzeDesign(design: WindowDesign): Promise<AISuggestion[]> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const suggestions: AISuggestion[] = [];
    
    // Suggestion 1: Optimize for cost
    if (design.frame.width > 1500 || design.frame.height > 2000) {
      suggestions.push({
        id: 'cost-optimization',
        title: 'Cost Optimization',
        description: 'Consider reducing the window size or using a standard profile to reduce costs by ~15%.',
        changes: {
          frame: {
            width: Math.max(1200, design.frame.width * 0.9),
            height: Math.max(1000, design.frame.height * 0.9),
            profile: 'profile-1'
          }
        },
        estimatedSavings: design.frame.width * design.frame.height * 0.0001 * 0.15,
        complexity: 'medium'
      });
    }
    
    // Suggestion 2: Energy efficiency
    if (design.frame.glassType !== 'glass-2') {
      suggestions.push({
        id: 'energy-efficiency',
        title: 'Improve Energy Efficiency',
        description: 'Upgrade to triple glazing for better thermal insulation and energy savings.',
        changes: {
          frame: {
            glassType: 'glass-2'
          }
        },
        estimatedEfficiencyImprovement: 25,
        complexity: 'low'
      });
    }
    
    // Suggestion 3: Mosquito nets
    if (!design.frame.hasMosquitoNet && design.sashes.some(s => !s.hasMosquitoNet)) {
      suggestions.push({
        id: 'mosquito-net',
        title: 'Add Mosquito Nets',
        description: 'Consider adding mosquito nets for better comfort, especially in summer months.',
        changes: {
          frame: {
            hasMosquitoNet: true
          },
          sashes: design.sashes.map(s => ({
            ...s,
            hasMosquitoNet: true
          }))
        },
        complexity: 'low'
      });
    }
    
    return suggestions;
  }
  
  static async calculateThermalProperties(design: WindowDesign): Promise<ThermalProperties> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let uValue = 1.4;
    let soundReduction = 30;
    let lightTransmittance = 0.8;
    
    if (design.frame.glassType === 'glass-2') {
      uValue *= 0.7;
      soundReduction += 5;
      lightTransmittance *= 0.9;
    }
    
    if (design.frame.profile === 'profile-2') {
      uValue *= 0.9;
      soundReduction += 2;
    }
    
    let energyEfficiency: 'A' | 'B' | 'C' | 'D' | 'E' = 'C';
    if (uValue < 0.8) energyEfficiency = 'A';
    else if (uValue < 1.0) energyEfficiency = 'B';
    else if (uValue < 1.4) energyEfficiency = 'C';
    else if (uValue < 2.0) energyEfficiency = 'D';
    else energyEfficiency = 'E';
    
    return {
      uValue: parseFloat(uValue.toFixed(2)),
      soundReduction: Math.round(soundReduction),
      lightTransmittance: parseFloat(lightTransmittance.toFixed(2)),
      energyEfficiency
    };
  }
  
  static async generateDesignFromImage(image: File): Promise<WindowDesign> {
    console.log('Processing image with mock AI service:', image.name);
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    return {
      frame: {
        width: 1250,
        height: 1550,
        profile: 'profile-1',
        color: '#ffffff',
        glassType: 'glass-1',
        hasMosquitoNet: false,
        accessories: []
      },
      sashes: [
        {
          id: 'sash-1',
          x: 10,
          y: 10,
          width: 80,
          height: 80,
          openingType: 'tilt-turn',
          color: '#ffffff',
          glassType: 'glass-1',
          hasMosquitoNet: false
        }
      ]
    };
  }
  
  static async generateDesignFromDescription(description: string): Promise<WindowDesign> {
    console.log('Processing description with mock AI service:', description);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const design: WindowDesign = {
      frame: { width: 1200, height: 1500, profile: 'profile-1', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false, accessories: [] },
      sashes: [ { id: 'sash-1', x: 10, y: 10, width: 80, height: 80, openingType: 'fixed', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false }]
    };
    
    if (description.toLowerCase().includes('large')) {
      design.frame.width = 1800;
      design.frame.height = 2000;
    }
    
    if (description.toLowerCase().includes('sliding')) {
      design.sashes[0].openingType = 'sliding';
    }
    
    if (description.toLowerCase().includes('brown')) {
      design.frame.color = '#8B4513';
      design.sashes[0].color = '#8B4513';
    }
    
    return design;
  }
}
