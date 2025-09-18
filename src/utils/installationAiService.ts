
import { WindowDesign, AISuggestion, ThermalProperties } from '@/lib/types';
import { AIService } from './aiService';

export class InstallationAIService extends AIService {
  static async analyzeInstallation(design: WindowDesign): Promise<AISuggestion[]> {
    const suggestions = await super.analyzeDesign(design);
    
    // Add installation-specific suggestions
    if (design.installationConstraints.outOfSquare) {
      suggestions.push({
        id: 'installation-shimming',
        title: 'Shimming Required',
        description: 'The rough opening is out of square. Additional shimming will be required for proper installation.',
        changes: {},
        complexity: 'medium',
        estimatedSavings: 0 // No savings, just information
      });
    }
    
    if (design.installationConstraints.unevenWalls) {
      suggestions.push({
        id: 'installation-leveling',
        title: 'Wall Leveling Required',
        description: 'The walls are uneven. Consider using adjustable mounting brackets for proper installation.',
        changes: {},
        complexity: 'high',
        estimatedSavings: 0
      });
    }
    
    // Check for proper rough opening size
    const minWidth = design.frame.width + 50;
    const minHeight = design.frame.height + 50;
    
    if (design.installationConstraints.roughOpeningSize.width < minWidth ||
        design.installationConstraints.roughOpeningSize.height < minHeight) {
      suggestions.push({
        id: 'opening-too-small',
        title: 'Rough Opening Too Small',
        description: `The rough opening is too small for the selected window. Minimum required: ${minWidth}mm x ${minHeight}mm`,
        changes: {
          installationConstraints: {
            ...design.installationConstraints,
            roughOpeningSize: {
              width: Math.max(design.installationConstraints.roughOpeningSize.width, minWidth),
              height: Math.max(design.installationConstraints.roughOpeningSize.height, minHeight)
            }
          }
        },
        complexity: 'high',
        estimatedSavings: 0
      });
    }
    
    return suggestions;
  }
}
