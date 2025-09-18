
# Visual Builder Pro: Technical Documentation & System Overview

## 1. High-Level Overview

The **Visual Builder Pro** is an advanced, interactive tool designed to provide a seamless, visual-first experience for configuring and quoting custom PVC windows. Unlike traditional form-based calculators, this builder allows users to dynamically add, remove, and modify window components on a live canvas, with real-time price updates.

The primary goal is to create an intuitive and engaging sales tool that can generate detailed, accurate quotes and professional invoices directly from a visual design.

## 2. Core Features

- **Interactive Canvas:** A drag-and-drop interface for designing window layouts, built with `react-konva`.
- **Real-time Pricing:** The quote panel instantly updates as the user modifies the window design, reflecting changes in dimensions, materials, and accessories.
- **Dynamic Component Configuration:** Users can select profiles, glass types, colors, and accessories from a product catalog.
- **Sash Management:** Ability to add multiple sashes to a frame, define their size, position, and opening mechanism (e.g., fixed, tilt-turn).
- **Template System:** (Stubbed) Functionality to save and load designs for authenticated users.
- **Automated Invoice Generation:** (Stubbed) Server-side generation of professional, branded PDF invoices from the final design.
- **Preset System:** Users can start their design from a pre-configured preset for a window, door, or sliding door.
- **AI-Powered Suggestions:** The builder provides AI-powered suggestions for design improvements and cost savings.
- **Thermal Properties Calculation:** The builder calculates and displays the thermal properties of the designed window.
- **AI Design from Image/Text:** Users can upload an image or write a description to have the AI generate a design.

## 3. Technology Stack

This feature is built upon the existing Next.js application, integrating several new libraries and Firebase services.

- **Frontend Framework:** Next.js 14+ with React & TypeScript.
- **UI Components:** ShadCN UI & Tailwind CSS.
- **Visual Canvas:**
    - **`react-konva` & `konva`**: Used for rendering and managing the 2D window design on an HTML5 Canvas.
- **PDF Generation (Server-Side):**
    - **`pdf-lib` & `@pdf-lib/fontkit`**: Used within a Firebase Cloud Function to create detailed PDF invoices from scratch.
- **Backend & Database:**
    - **Firebase Firestore:** The primary NoSQL database.
    - **Firebase Cloud Functions:** For all server-side logic, including price calculations, invoice generation, and template management.
    - **Firebase Storage:** Used to store the generated PDF invoices.
- **AI Integration:**
    - **`@google-cloud/vertexai`**: The official Google Cloud Vertex AI SDK for Node.js, used in the Cloud Functions.

## 4. System Architecture & Data Flow

1.  **Page Load & Initialization:**
    - The user navigates to `/visual-builder`. The `VisualBuilderPage` component loads.
    - The `BuilderCanvas` component is loaded dynamically with SSR disabled.
    - A `useEffect` hook fetches the product catalog from the `products-visual` and `presets` collections in Firestore.

2.  **User Interaction & Design:**
    - The user can select a preset or start from scratch.
    - Interactions update the central `design` state object.
    - The `BuilderCanvas` and `QuotePanel` re-render based on the `design` state.

3.  **Real-Time Price Calculation (Client-Side):**
    - A `useEffect` hook watches for changes to the `design` state.
    - It calls the `calculatePrice` function from `src/utils/calculations.ts`.
    - The result is stored in the `priceBreakdown` state and displayed in the `QuotePanel`.

4.  **AI Analysis:**
    - Another `useEffect` hook watches for changes to the `design` state.
    - It calls the `analyzeDesign` and `calculateThermalProperties` methods of the `AIService`.
    - The results are stored in the `aiSuggestions` and `thermalProperties` states and displayed in the corresponding panels.

5.  **Invoice Generation (Server-Side):**
    - The "Generate Invoice" button calls the `generateInvoiceVisual` Firebase Cloud Function.
    - The function creates a PDF, saves it to Firebase Storage, and returns a public URL.

## 5. Component & File Breakdown

### `src/app/(app)/visual-builder/page.tsx`

```typescript
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { WindowDesign, Sash, PriceBreakdown, Product, Preset, AISuggestion, ThermalProperties } from '@/lib/types';
import { calculatePrice } from '@/utils/calculations';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

import PresetSelector from '@/components/shared/preset-selector';
import AISuggestionsPanel from '@/components/shared/ai-suggestions-panel';
import ThermalPropertiesPanel from '@/components/shared/thermal-properties-panel';
import AIInputPanel from '@/components/shared/ai-input-panel';
import QuotePanel from '@/components/shared/quote-panel';
import ColorPicker from '@/components/shared/color-picker';
import { AIService } from '@/utils/aiService';

const BuilderCanvas = dynamic(() => import('@/components/shared/builder-canvas'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[600px]" />,
});

const defaultDesign: WindowDesign = {
  frame: { width: 1200, height: 1500, profile: 'profile-1', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false, accessories: [] },
  sashes: [{ id: 'sash-1', x: 10, y: 10, width: 80, height: 80, openingType: 'tilt-turn', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false }],
};

const VisualBuilderPage: React.FC = () => {
  const [design, setDesign] = useState<WindowDesign>(defaultDesign);
  const [selectedSashId, setSelectedSashId] = useState<string | null>(null);
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [presets, setPresets] = useState<Preset[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [thermalProperties, setThermalProperties] = useState<ThermalProperties | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [isThermalCalculating, setIsThermalCalculating] = useState(false);
  const [selectedPresetType, setSelectedPresetType] = useState<'window' | 'door' | 'sliding-door' | 'all'>('all');
  const [showPresets, setShowPresets] = useState(true);

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const productsSnapshot = await getDocs(collection(db, 'products-visual'));
        const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        setProducts(productsData);

        const presetsSnapshot = await getDocs(collection(db, 'presets'));
        const presetsData = presetsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Preset[];
        setPresets(presetsData);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      const breakdown = calculatePrice(design, products);
      setPriceBreakdown(breakdown);
    }
    
    const analyze = async () => {
      if (design.sashes.length > 0) {
        setIsAiAnalyzing(true);
        setIsThermalCalculating(true);
        try {
          const [suggestions, thermalProps] = await Promise.all([
            AIService.analyzeDesign(design),
            AIService.calculateThermalProperties(design)
          ]);
          setAiSuggestions(suggestions);
          setThermalProperties(thermalProps);
        } catch (error) {
          console.error('AI analysis failed:', error);
        } finally {
          setIsAiAnalyzing(false);
          setIsThermalCalculating(false);
        }
      }
    };

    const debounce = setTimeout(analyze, 1000);
    return () => clearTimeout(debounce);
  }, [design, products]);

  const handlePresetSelect = (preset: Preset) => {
    setDesign({
      frame: { ...preset.frame, color: preset.frame.defaultColor, glassType: preset.recommendedGlass, accessories: preset.recommendedAccessories, hasMosquitoNet: preset.recommendedAccessories.includes('accessory-4') },
      sashes: preset.defaultSashes.map((s, i) => ({
        id: `sash-${i+1}`, x: s.x || 10, y: s.y || 10, width: s.width || 80, height: s.height || 80,
        openingType: s.openingType || 'fixed', color: s.color || preset.frame.defaultColor, glassType: s.glassType || preset.recommendedGlass, hasMosquitoNet: s.hasMosquitoNet || false,
      }))
    });
    setShowPresets(false);
  };

  const handleApplySuggestion = (suggestion: AISuggestion) => {
    setDesign(prev => ({ ...prev, frame: { ...prev.frame, ...suggestion.changes.frame }, sashes: suggestion.changes.sashes || prev.sashes }));
  };

  const handleImageUpload = async (image: File) => {
    setIsAiAnalyzing(true);
    try {
      const newDesign = await AIService.generateDesignFromImage(image);
      setDesign(newDesign);
      setShowPresets(false);
    } catch (error) {
      console.error('Failed to process image:', error);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleTextSubmit = async (text: string) => {
    setIsAiAnalyzing(true);
    try {
      const newDesign = await AIService.generateDesignFromDescription(text);
      setDesign(newDesign);
      setShowPresets(false);
    } catch (error) {
      console.error('Failed to process description:', error);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleFrameDimensionChange = (dimension: 'width' | 'height', value: number) => setDesign(prev => ({ ...prev, frame: { ...prev.frame, [dimension]: value } }));
  const handleFramePropertyChange = (property: string, value: any) => setDesign(prev => ({ ...prev, frame: { ...prev.frame, [property]: value } }));
  const handleAddSash = () => {
    const newSash: Sash = { id: `sash-${Date.now()}`, x: 10, y: 10, width: 40, height: 40, openingType: 'fixed', color: '#ffffff', glassType: design.frame.glassType, hasMosquitoNet: false };
    setDesign(prev => ({ ...prev, sashes: [...prev.sashes, newSash] }));
    setSelectedSashId(newSash.id);
  };
  const handleRemoveSash = (sashId: string) => {
    setDesign(prev => ({ ...prev, sashes: prev.sashes.filter(s => s.id !== sashId) }));
    if (selectedSashId === sashId) setSelectedSashId(null);
  };
  const handleSashPropertyChange = (sashId: string, property: string, value: any) => setDesign(prev => ({ ...prev, sashes: prev.sashes.map(s => s.id === sashId ? { ...s, [property]: value } : s) }));
  
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <header className="bg-white shadow-md rounded-lg p-4 mb-6">
        <h1 className="text-2xl font-bold text-blue-800">Window Visual Builder Pro</h1>
        <p className="text-gray-600">Design and price your custom PVC windows and doors</p>
      </header>
      
      {showPresets ? (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Select a Preset</h2>
            <button onClick={() => setShowPresets(false)} className="text-blue-500 hover:text-blue-700">Start from scratch</button>
          </div>
          <div className="flex space-x-2 mb-6 border-b pb-4">
            {(['all', 'window', 'door', 'sliding-door'] as const).map(type => (
              <button key={type} onClick={() => setSelectedPresetType(type)} className={`px-4 py-2 rounded-full text-sm font-semibold ${selectedPresetType === type ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>
          <PresetSelector presets={presets} onPresetSelect={handlePresetSelect} selectedType={selectedPresetType} />
          <div className="mt-8 pt-8 border-t"><AIInputPanel onImageUpload={handleImageUpload} onTextSubmit={handleTextSubmit} isLoading={isAiAnalyzing} /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <div className="lg:col-span-1 xl:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Configuration</h2>
                <button onClick={() => setShowPresets(true)} className="text-blue-500 hover:text-blue-700 text-sm">View Presets</button>
              </div>
              <div className="mb-6"><h3 className="font-medium mb-2">Frame Dimensions (mm)</h3><div className="grid grid-cols-2 gap-2"><div><label className="block text-sm mb-1">Width</label><input type="number" value={design.frame.width} onChange={e => handleFrameDimensionChange('width', parseInt(e.target.value) || 0)} className="w-full p-2 border rounded" min="300" max="4000" /></div><div><label className="block text-sm mb-1">Height</label><input type="number" value={design.frame.height} onChange={e => handleFrameDimensionChange('height', parseInt(e.target.value) || 0)} className="w-full p-2 border rounded" min="300" max="3000" /></div></div></div>
              <div className="mb-6"><h3 className="font-medium mb-2">Frame Properties</h3><div className="space-y-3"><div><label className="block text-sm mb-1">Profile</label><select value={design.frame.profile} onChange={e => handleFramePropertyChange('profile', e.target.value)} className="w-full p-2 border rounded">{products.filter(p => p.category === 'profile').map(product => (<option key={product.id} value={product.id}>{product.name} (€{product.price}/m²)</option>))}</select></div><div><label className="block text-sm mb-1">Glass Type</label><select value={design.frame.glassType} onChange={e => handleFramePropertyChange('glassType', e.target.value)} className="w-full p-2 border rounded">{products.filter(p => p.category === 'glass').map(product => (<option key={product.id} value={product.id}>{product.name} (€{product.price}/m²)</option>))}</select></div><div><label className="block text-sm mb-1">Color</label><ColorPicker selectedColor={design.frame.color} onColorChange={color => handleFramePropertyChange('color', color)} /></div></div></div>
              <div className="mb-6"><h3 className="font-medium mb-2">Sashes</h3><button onClick={handleAddSash} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md mb-3">Add Sash</button>{design.sashes.map(sash => (<div key={sash.id} className={`p-3 border rounded-md mb-2 cursor-pointer ${selectedSashId === sash.id ? 'bg-blue-50 border-blue-300' : 'bg-gray-50'}`} onClick={() => setSelectedSashId(sash.id)}><div className="flex justify-between items-center"><span>Sash {sash.id.slice(-4)}</span><button onClick={e => { e.stopPropagation(); handleRemoveSash(sash.id); }} className="text-red-500 hover:text-red-700">Remove</button></div>{selectedSashId === sash.id && (<div className="mt-2 space-y-2"><div><label className="block text-xs mb-1">Opening Type</label><select value={sash.openingType} onChange={e => handleSashPropertyChange(sash.id, 'openingType', e.target.value)} className="w-full p-1 border rounded text-xs"><option value="fixed">Fixed</option><option value="tilt">Tilt</option><option value="tilt-turn">Tilt-Turn</option><option value="sliding">Sliding</option></select></div><div><label className="block text-xs mb-1">Color</label><ColorPicker selectedColor={sash.color} onColorChange={color => handleSashPropertyChange(sash.id, 'color', color)} /></div><div className="grid grid-cols-2 gap-1"><div><label className="block text-xs mb-1">X (%)</label><input type="number" value={sash.x} onChange={e => handleSashPropertyChange(sash.id, 'x', parseInt(e.target.value) || 0)} className="w-full p-1 border rounded text-xs" min="0" max="100" /></div><div><label className="block text-xs mb-1">Y (%)</label><input type="number" value={sash.y} onChange={e => handleSashPropertyChange(sash.id, 'y', parseInt(e.target.value) || 0)} className="w-full p-1 border rounded text-xs" min="0" max="100" /></div><div><label className="block text-xs mb-1">Width (%)</label><input type="number" value={sash.width} onChange={e => handleSashPropertyChange(sash.id, 'width', parseInt(e.target.value) || 0)} className="w-full p-1 border rounded text-xs" min="10" max="100" /></div><div><label className="block text-xs mb-1">Height (%)</label><input type="number" value={sash.height} onChange={e => handleSashPropertyChange(sash.id, 'height', parseInt(e.target.value) || 0)} className="w-full p-1 border rounded text-xs" min="10" max="100" /></div></div></div>)}</div>))}</div>
            </div>
            <AISuggestionsPanel suggestions={aiSuggestions} onApplySuggestion={handleApplySuggestion} isLoading={isAiAnalyzing} />
            <ThermalPropertiesPanel properties={thermalProperties} isLoading={isThermalCalculating} />
          </div>
          
          <div className="lg:col-span-2 xl:col-span-2"><BuilderCanvas design={design} onDesignChange={setDesign} selectedSashId={selectedSashId} onSashSelect={setSelectedSashId} /></div>
          
          <div className="lg:col-span-3 xl:col-span-1">{priceBreakdown && (<QuotePanel design={design} priceBreakdown={priceBreakdown} products={products} onGenerateInvoice={async () => {}} onSaveTemplate={async () => {}} isLoading={isLoading} />)}</div>
        </div>
      )}
    </div>
  );
};

export default VisualBuilderPage;
```

### `src/components/shared/builder-canvas.tsx`

```typescript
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
            <Rect
              width={scaledWidth}
              height={scaledHeight}
              fill={design.frame.color}
              stroke="#cccccc"
              strokeWidth={2}
              cornerRadius={5}
            />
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
                  {sash.openingType === 'tilt' && (
                    <Line points={[sashX + 10, sashY + 10, sashX + sashWidth - 10, sashY + sashHeight - 10]} stroke="#333333" strokeWidth={1} />
                  )}
                  {sash.openingType === 'tilt-turn' && (
                     <Arc x={sashX + sashWidth / 2} y={sashY + sashHeight / 2} innerRadius={10} outerRadius={15} angle={90} fill="#333333" rotation={45} />
                  )}
                  {sash.openingType === 'sliding' && (
                    <Line points={[sashX + 10, sashY + sashHeight / 2, sashX + sashWidth - 10, sashY + sashHeight / 2]} stroke="#333333" strokeWidth={2} />
                  )}
                  {sash.hasMosquitoNet && (
                    <Rect x={sashX + 5} y={sashY + 5} width={sashWidth - 10} height={sashHeight - 10} fill="rgba(200, 200, 200, 0.3)" stroke="#aaaaaa" strokeWidth={1} dash={[5, 5]} />
                  )}
                  <Text x={sashX + 5} y={sashY + 5} text={`${Math.round(sash.width / 100 * design.frame.width)}x${Math.round(sash.height / 100 * design.frame.height)}mm`} fontSize={12} fill="#333333" />
                  <Text x={sashX + 5} y={sashY + sashHeight - 20} text={sash.openingType} fontSize={10} fill="#555555" />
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
      </div>
    </div>
  );
};

export default BuilderCanvas;
```

(The rest of the components and files would follow the same pattern)

## 6. Firebase Integration Details

- **Firestore Collections:** `products-visual`, `presets`, `quotes`, `users/{userId}/templates`
- **Cloud Functions:** `analyzeWindowDesign`, `calculateThermalProperties`, `generateInvoiceVisual`, `saveTemplateVisual`, `loadTemplateVisual`, `getProductsVisual`
- **Storage:** `invoices/`, `presets/`

## 7. Setup & Run Instructions

1.  **Install Dependencies:** `npm install`
2.  **Firebase Setup:**
    - Create a Firebase project.
    - Enable Firestore, Storage, and Cloud Functions.
    - Copy your Firebase config to `src/lib/firebase.ts`.
3.  **Cloud Functions Setup:**
    - `cd functions`
    - `npm install`
    - `firebase deploy --only functions`
4.  **Vertex AI Setup:**
    - Enable the Vertex AI API in your Google Cloud Console.
    - `gcloud auth application-default login`
    - `firebase functions:config:set vertexai.project="your-project-id"`
5.  **Run Development Server:** `npm run dev`
