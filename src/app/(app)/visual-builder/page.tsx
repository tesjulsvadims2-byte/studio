
"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { WindowDesign, Sash, PriceBreakdown, Product, Preset, AISuggestion, ThermalProperties } from '@/lib/types';
import { calculatePrice } from '@/utils/calculations';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

// Import all the necessary components
import PresetSelector from '@/components/shared/preset-selector';
import AISuggestionsPanel from '@/components/shared/ai-suggestions-panel';
import ThermalPropertiesPanel from '@/components/shared/thermal-properties-panel';
import AIInputPanel from '@/components/shared/ai-input-panel';
import InstallationQuotePanel from '@/components/shared/installation-quote-panel';
import ColorPicker from '@/components/shared/color-picker';
import { InstallationAIService } from '@/utils/installationAiService';
import InstallationToolsPanel from '@/components/shared/installation-tools-panel';

// Dynamically import the canvas component with SSR turned off
const BuilderCanvas = dynamic(() => import('@/components/shared/installation-focused-builder-canvas'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[600px] rounded-lg" />,
});

// A single default design to ensure the app state is always valid
const createDefaultDesign = (): WindowDesign => ({
  frame: { width: 1200, height: 1500, profile: 'profile-1', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false, accessories: [] },
  sashes: [{ id: `sash-${Date.now()}`, x: 10, y: 10, width: 80, height: 80, openingType: 'tilt-turn', color: '#ffffff', glassType: 'glass-1', hasMosquitoNet: false }],
  installationConstraints: {
    wallThickness: 150,
    roughOpeningSize: { width: 1250, height: 1550 },
    structuralLimitations: [],
    accessibilityRequirements: [],
    buildingCodeCompliance: [],
    unevenWalls: false,
    outOfSquare: false,
    moistureIssues: false,
    insulationRequirements: false,
  },
  workflowIntegration: {
    preInstallationChecklist: [],
    installationSteps: [],
    toolsRequired: [],
    crewSize: 2,
    timeEstimate: 180,
  },
});

const VisualBuilderPage: React.FC = () => {
  const [design, setDesign] = useState<WindowDesign>(createDefaultDesign());
  const [selectedSashId, setSelectedSashId] = useState<string | null>(null);
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [thermalProperties, setThermalProperties] = useState<ThermalProperties | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [isThermalCalculating, setIsThermalCalculating] = useState(false);
  const [view, setView] = useState<'presets' | 'configure'>('presets'); // Controls the left panel view

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const productsSnapshot = await getDocs(collection(db, 'products-visual'));
        setProducts(productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);

        const presetsSnapshot = await getDocs(collection(db, 'presets'));
        setPresets(presetsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Preset[]);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!products.length) return;

    setPriceBreakdown(calculatePrice(design, products));

    const analyze = async () => {
      setIsAiAnalyzing(true);
      setIsThermalCalculating(true);
      try {
        const [suggestions, thermalProps] = await Promise.all([
          InstallationAIService.analyzeInstallation(design),
          InstallationAIService.calculateThermalProperties(design)
        ]);
        setAiSuggestions(suggestions);
        setThermalProperties(thermalProps);
      } catch (error) {
        console.error('AI analysis failed:', error);
      } finally {
        setIsAiAnalyzing(false);
        setIsThermalCalculating(false);
      }
    };

    const debounce = setTimeout(analyze, 1500);
    return () => clearTimeout(debounce);
  }, [design, products]);

  const handleDesignInitialization = (newDesign: Partial<WindowDesign>) => {
    setDesign(prev => ({ ...prev, ...newDesign, frame: { ...prev.frame, ...newDesign.frame }, sashes: newDesign.sashes || prev.sashes }));
    setView('configure');
  };

  const handlePresetSelect = (preset: Preset) => {
    handleDesignInitialization({
      frame: { ...preset.frame, color: preset.frame.defaultColor, glassType: preset.recommendedGlass, accessories: preset.recommendedAccessories, hasMosquitoNet: false },
      sashes: preset.defaultSashes.map((s, i) => ({
        id: `sash-${i+1}`, x: s.x || 10, y: s.y || 10, width: s.width || 80, height: s.height || 80,
        openingType: s.openingType || 'fixed', color: s.color || preset.frame.defaultColor, glassType: s.glassType || preset.recommendedGlass, hasMosquitoNet: s.hasMosquitoNet || false,
      }))
    });
  };

  const handleApplySuggestion = (suggestion: AISuggestion) => {
    setDesign(prev => ({ ...prev, ...suggestion.changes, frame: { ...prev.frame, ...suggestion.changes.frame }, sashes: suggestion.changes.sashes || prev.sashes }));
  };

  const handleImageUpload = async (image: File) => {
    setIsAiAnalyzing(true);
    try {
      const newDesign = await InstallationAIService.generateDesignFromImage(image);
      handleDesignInitialization(newDesign);
    } catch (error) {
      console.error('Failed to process image:', error);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleTextSubmit = async (text: string) => {
    setIsAiAnalyzing(true);
    try {
      const newDesign = await InstallationAIService.generateDesignFromDescription(text);
      handleDesignInitialization(newDesign);
    } catch (error) {
      console.error('Failed to process description:', error);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // Configuration Panel Component
  const ConfigurationPanel = () => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{view === 'presets' ? 'Start Your Design' : 'Configuration'}</h2>
        <button onClick={() => setView('presets')} className="text-blue-500 hover:text-blue-700 text-sm">Back to Presets</button>
      </div>
      {view === 'presets' ? (
        <>
          <PresetSelector presets={presets} onPresetSelect={handlePresetSelect} selectedType="all" />
          <div className="mt-8 pt-8 border-t"><AIInputPanel onImageUpload={handleImageUpload} onTextSubmit={handleTextSubmit} isLoading={isAiAnalyzing} /></div>
        </>
      ) : (
        <div className="space-y-6">
          <div><h3 className="font-medium mb-2">Frame Dimensions (mm)</h3><div className="grid grid-cols-2 gap-2"><div><label className="block text-sm mb-1">Width</label><Input type="number" value={design.frame.width} onChange={e => setDesign(d => ({...d, frame: {...d.frame, width: parseInt(e.target.value) || 0}}))} className="w-full p-2 border rounded" /></div><div><label className="block text-sm mb-1">Height</label><Input type="number" value={design.frame.height} onChange={e => setDesign(d => ({...d, frame: {...d.frame, height: parseInt(e.target.value) || 0}}))} className="w-full p-2 border rounded" /></div></div></div>
          <div><h3 className="font-medium mb-2">Frame Properties</h3><div className="space-y-3"><div><label className="block text-sm mb-1">Profile</label><select value={design.frame.profile} onChange={e => setDesign(d => ({...d, frame: {...d.frame, profile: e.target.value}}))} className="w-full p-2 border rounded">{products.filter(p => p.category === 'profile').map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}</select></div><div><label className="block text-sm mb-1">Glass Type</label><select value={design.frame.glassType} onChange={e => setDesign(d => ({...d, frame: {...d.frame, glassType: e.target.value}}))} className="w-full p-2 border rounded">{products.filter(p => p.category === 'glass').map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}</select></div><div><label className="block text-sm mb-1">Color</label><ColorPicker selectedColor={design.frame.color} onColorChange={c => setDesign(d => ({...d, frame: {...d.frame, color: c}}))} /></div></div></div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <header className="bg-white shadow-md rounded-lg p-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Installation-Focused Visual Builder</h1>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panels */}
        <div className="lg:col-span-3 space-y-6">
          <ConfigurationPanel />
          <InstallationToolsPanel design={design} onDesignChange={setDesign} />
          <AISuggestionsPanel suggestions={aiSuggestions} onApplySuggestion={handleApplySuggestion} isLoading={isAiAnalyzing} />
          <ThermalPropertiesPanel properties={thermalProperties} isLoading={isThermalCalculating} />
        </div>
        
        {/* Middle Canvas & Right Quote Panel */}
        <div className="lg:col-span-9 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <BuilderCanvas design={design} onDesignChange={setDesign} selectedSashId={selectedSashId} onSashSelect={setSelectedSashId} />
          </div>
          <div className="xl:col-span-1">
            {priceBreakdown && <InstallationQuotePanel design={design} priceBreakdown={priceBreakdown} products={products} onGenerateInvoice={async () => {}} onSaveTemplate={async () => {}} isLoading={isLoading} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualBuilderPage;
