
"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Line, Arc, Text } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';
import { Stage as StageType } from 'konva/lib/Stage';
import { WindowDesign } from '@/lib/types';

interface BuilderCanvasProps {
  design: WindowDesign;
  onDesignChange: (design: WindowDesign) => void;
  selectedSashId: string | null;
  onSashSelect: (sashId: string | null) => void;
}

const BuilderCanvas: React.FC<BuilderCanvasProps> = ({
  design,
  onDesignChange,
  selectedSashId,
  onSashSelect,
}) => {
  const stageRef = useRef<StageType>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  
  const scale = Math.min(
    canvasSize.width / design.frame.width,
    canvasSize.height / design.frame.height,
    1
  );
  
  const scaledWidth = design.frame.width * scale;
  const scaledHeight = design.frame.height * scale;

  useEffect(() => {
    const maxWidth = 800;
    const maxHeight = 600;
    
    const scaleFactor = Math.min(
      maxWidth / design.frame.width,
      maxHeight / design.frame.height,
      1
    );
    
    setCanvasSize({
      width: design.frame.width * scaleFactor,
      height: design.frame.height * scaleFactor,
    });
  }, [design.frame.width, design.frame.height]);

  const handleStageClick = (e: KonvaEventObject<MouseEvent>) => {
    // If the click is on the stage itself (the background), deselect any sash
    if (e.target === e.target.getStage()) {
      onSashSelect(null);
    }
  };

  const handleSashDragEnd = (sashId: string, e: KonvaEventObject<DragEvent>) => {
    const newSashes = design.sashes.map(sash => {
      if (sash.id === sashId) {
        return {
          ...sash,
          x: (e.target.x() / scaledWidth) * 100,
          y: (e.target.y() / scaledHeight) * 100,
        };
      }
      return sash;
    });
    onDesignChange({ ...design, sashes: newSashes });
  };
  
  return (
    <div className="border rounded-lg p-4 bg-white shadow-md">
      <h2 className="text-xl font-semibold mb-4">Window Builder</h2>
      <div className="flex justify-center items-center" style={{ minHeight: '600px' }}>
        <Stage
          ref={stageRef}
          width={scaledWidth}
          height={scaledHeight}
          onClick={handleStageClick}
          className="border border-gray-300"
        >
          <Layer>
            {/* Draw Frame */}
            <Rect
              width={scaledWidth}
              height={scaledHeight}
              fill={design.frame.color}
              stroke="#cccccc"
              strokeWidth={2}
              cornerRadius={5}
            />

            {/* Draw Sashes */}
            {design.sashes.map(sash => {
              const sashX = (sash.x / 100) * scaledWidth;
              const sashY = (sash.y / 100) * scaledHeight;
              const sashWidth = (sash.width / 100) * scaledWidth;
              const sashHeight = (sash.height / 100) * scaledHeight;

              return (
                <React.Fragment key={sash.id}>
                  <Rect
                    x={sashX}
                    y={sashY}
                    width={sashWidth}
                    height={sashHeight}
                    fill={sash.color}
                    stroke="#999999"
                    strokeWidth={1.5}
                    cornerRadius={3}
                    draggable
                    onClick={() => onSashSelect(sash.id)}
                    onTap={() => onSashSelect(sash.id)}
                    onDragEnd={(e) => handleSashDragEnd(sash.id, e)}
                  />

                  {/* Opening Indicators */}
                  {sash.openingType === 'tilt' && (
                    <Line points={[sashX + 10, sashY + 10, sashX + sashWidth - 10, sashY + sashHeight - 10]} stroke="#333333" strokeWidth={1} />
                  )}
                  {sash.openingType === 'tilt-turn' && (
                     <Arc x={sashX + sashWidth / 2} y={sashY + sashHeight / 2} innerRadius={10} outerRadius={15} angle={90} fill="#333333" rotation={45} />
                  )}
                  {sash.openingType === 'sliding' && (
                    <Line points={[sashX + 10, sashY + sashHeight / 2, sashX + sashWidth - 10, sashY + sashHeight / 2]} stroke="#333333" strokeWidth={2} />
                  )}
                  
                  {/* Mosquito Net */}
                  {sash.hasMosquitoNet && (
                    <Rect x={sashX + 5} y={sashY + 5} width={sashWidth - 10} height={sashHeight - 10} fill="rgba(200, 200, 200, 0.3)" stroke="#aaaaaa" strokeWidth={1} dash={[5, 5]} />
                  )}

                  {/* Texts */}
                  <Text x={sashX + 5} y={sashY + 5} text={`${Math.round(sash.width / 100 * design.frame.width)}x${Math.round(sash.height / 100 * design.frame.height)}mm`} fontSize={12} fill="#333333" />
                  <Text x={sashX + 5} y={sashY + sashHeight - 20} text={sash.openingType} fontSize={10} fill="#555555" />

                  {/* Selection Highlight */}
                  {selectedSashId === sash.id && (
                    <Rect
                      x={sashX - 2}
                      y={sashY - 2}
                      width={sashWidth + 4}
                      height={sashHeight + 4}
                      stroke="#0066ff"
                      strokeWidth={2}
                      dash={[5, 5]}
                      listening={false} // Prevents the highlight from interfering with clicks
                    />
                  )}
                </React.Fragment>
              );
            })}
          </Layer>
        </Stage>
      </div>
      <div className="mt-4 text-sm text-gray-600 text-center">
        Dimensions: {design.frame.width}mm × {design.frame.height}mm
      </div>
    </div>
  );
};

export default BuilderCanvas;
