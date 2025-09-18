
"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Line, Text } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';
import { Stage as StageType } from 'konva/lib/Stage';
import { WindowDesign } from '@/lib/types';

interface BuilderCanvasProps {
  design: WindowDesign;
  onDesignChange: (design: WindowDesign) => void;
  selectedSashId: string | null;
  onSashSelect: (sashId: string | null) => void;
}

const InstallationFocusedBuilderCanvas: React.FC<BuilderCanvasProps> = ({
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
  
  const renderInstallationGuides = () => {
    return (
      <>
        <Line
          points={[0, scaledHeight, 50, scaledHeight, 50, scaledHeight - design.installationConstraints.wallThickness * scale]}
          stroke="#8B4513"
          strokeWidth={1}
          dash={[5, 5]}
        />
        
        <Rect
          x={scaledWidth * 0.05}
          y={scaledHeight * 0.05}
          width={scaledWidth * 0.9}
          height={scaledHeight * 0.9}
          stroke="#FF0000"
          strokeWidth={1}
          dash={[5, 5]}
          listening={false}
        />
        
        <Line
          points={[scaledWidth - 30, 10, scaledWidth - 10, 10]}
          stroke={design.installationConstraints.outOfSquare ? "#FF0000" : "#00FF00"}
          strokeWidth={2}
        />
        
        <Line
          points={[scaledWidth - 20, 10, scaledWidth - 20, 30]}
          stroke="#0000FF"
          strokeWidth={1}
          dash={[2, 2]}
        />
      </>
    );
  };

  return (
    <div className="border rounded-lg p-4 bg-white shadow-md">
      <h2 className="text-xl font-semibold mb-4">Window Installation Builder</h2>
      <div className="flex justify-center items-center" style={{ minHeight: '600px' }}>
        <Stage
          ref={stageRef}
          width={scaledWidth}
          height={scaledHeight}
          onClick={handleStageClick}
          className="border border-gray-300"
        >
          <Layer>
            <Rect
              width={scaledWidth}
              height={scaledHeight}
              fill="#F5F5DC"
              listening={false}
            />
            
            {Array.from({ length: Math.floor(scaledWidth / 50) }).map((_, i) => (
              <Rect
                key={`stud-${i}`}
                x={i * 50}
                y={0}
                width={10}
                height={scaledHeight}
                fill="#8B4513"
                opacity={0.3}
                listening={false}
              />
            ))}
            
            <Rect
              x={scaledWidth * 0.05}
              y={scaledHeight * 0.05}
              width={scaledWidth * 0.9}
              height={scaledHeight * 0.9}
              fill="#87CEEB"
              listening={false}
            />
            
            <Rect
              x={scaledWidth * 0.1}
              y={scaledHeight * 0.1}
              width={scaledWidth * 0.8}
              height={scaledHeight * 0.8}
              fill="#A9A9A9"
              opacity={0.5}
              listening={false}
            />
            
            <Rect
              width={scaledWidth}
              height={scaledHeight}
              fill={design.frame.color}
              stroke="#cccccc"
              strokeWidth={2}
              cornerRadius={5}
            />
            
            {renderInstallationGuides()}
            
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
                  
                  {selectedSashId === sash.id && (
                    <>
                      <Line
                        points={[sashX + sashWidth / 2, 0, sashX + sashWidth / 2, scaledHeight]}
                        stroke="#0066ff"
                        strokeWidth={1}
                        dash={[5, 5]}
                        listening={false}
                      />
                      <Line
                        points={[0, sashY + sashHeight / 2, scaledWidth, sashY + sashHeight / 2]}
                        stroke="#0066ff"
                        strokeWidth={1}
                        dash={[5, 5]}
                        listening={false}
                      />
                    </>
                  )}
                  
                  <Text 
                    x={sashX + 5} 
                    y={sashY + 5} 
                    text={`${Math.round(sash.width / 100 * design.frame.width)}x${Math.round(sash.height / 100 * design.frame.height)}mm`} 
                    fontSize={12} 
                    fill="#333333" 
                  />
                  <Text 
                    x={sashX + 5} 
                    y={sashY + sashHeight - 20} 
                    text={sash.openingType} 
                    fontSize={10} 
                    fill="#555555" 
                  />
                  
                  {selectedSashId === sash.id && (
                    <Rect
                      x={sashX - 2}
                      y={sashY - 2}
                      width={sashWidth + 4}
                      height={sashHeight + 4}
                      stroke="#0066ff"
                      strokeWidth={2}
                      dash={[5, 5]}
                      listening={false}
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
        {design.installationConstraints.outOfSquare && (
          <span className="ml-2 text-red-600">(Out of Square - Shim Required)</span>
        )}
      </div>
    </div>
  );
};

export default InstallationFocusedBuilderCanvas;
