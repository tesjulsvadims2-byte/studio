
import { WindowDesign, FrameTemplate, SashTemplate, Sash } from '@/lib/types';

export const useSmartSashPlacement = (design: WindowDesign, frameTemplate: FrameTemplate | null) => {
  const suggestSashPlacement = (sashTemplate: SashTemplate): { x: number; y: number } => {
    if (!frameTemplate) return { x: 10, y: 10 };
    
    // Find the best position based on frame division pattern
    const pattern = frameTemplate.divisionPattern[0];
    
    if (pattern.type === 'grid') {
      const gridCells = pattern.sizes.flatMap((row, rowIndex) => 
        pattern.sizes.map((col, colIndex) => ({
          x: pattern.sizes.slice(0, colIndex).reduce((sum, s) => sum + s, 0),
          y: pattern.sizes.slice(0, rowIndex).reduce((sum, s) => sum + s, 0),
          width: col,
          height: row,
          occupied: false
        }))
      );
      
      design.sashes.forEach(sash => {
        const sashCenterX = sash.x + sash.width / 2;
        const sashCenterY = sash.y + sash.height / 2;
        
        const occupiedCell = gridCells.find(cell => 
          sashCenterX >= cell.x && sashCenterX <= cell.x + cell.width &&
          sashCenterY >= cell.y && sashCenterY <= cell.y + cell.height
        );
        
        if (occupiedCell) {
          occupiedCell.occupied = true;
        }
      });
      
      const emptyCell = gridCells.find(cell => 
        !cell.occupied && 
        sashTemplate.width <= cell.width && 
        sashTemplate.height <= cell.height
      );
      
      if (emptyCell) {
        return {
          x: emptyCell.x + (emptyCell.width - sashTemplate.width) / 2,
          y: emptyCell.y + (emptyCell.height - sashTemplate.height) / 2
        };
      }
    }
    
    return { x: 10, y: 10 };
  };

  const validateSashPlacement = (sash: Sash): boolean => {
    if (!frameTemplate) return true;
    
    if (sash.x + sash.width > 100 || sash.y + sash.height > 100) {
      return false;
    }
    
    const hasCollision = design.sashes.some(existingSash => 
      existingSash.id !== sash.id &&
      sash.x < existingSash.x + existingSash.width &&
      sash.x + sash.width > existingSash.x &&
      sash.y < existingSash.y + existingSash.height &&
      sash.y + sash.height > existingSash.y
    );
    
    return !hasCollision;
  };

  return { suggestSashPlacement, validateSashPlacement };
};
