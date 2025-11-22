
import React from 'react';
import { AddIcon, BlindsIcon, CurtainsIcon } from './Icons';
import { ProductButton } from './ui/Buttons';
import { NumberInput, SelectInput, CheckboxInput } from './ui/Forms';
import { WindowItemConfig, getCurrentPricing, getDefaultConfig, getCurtainTemplate, getBlindTemplate, CurtainTemplate, BlindTemplate } from '../types';

interface QuoteCalculatorProps {
    config: WindowItemConfig;
    onConfigChange: (updates: Partial<WindowItemConfig>) => void;
    onAddItem: () => void;
    onOpenSettings?: () => void;
}

export const QuoteCalculator: React.FC<QuoteCalculatorProps> = ({ config, onConfigChange, onAddItem, onOpenSettings }) => {
    const { product, width, height, quantity, fabric, header, gathering, hasSecondLayer, fabric2, header2, gathering2, hasLining, hasWaveTrack, hasWaveTape, hasFixing, blindType, material, slatSize, controlType } = config;
    const [selectedTemplate, setSelectedTemplate] = React.useState<string>('custom');
    const PRICING = getCurrentPricing();

    // Validation Logic
    const validateDimension = (val: number, label: string): string | undefined => {
        if (isNaN(val)) return "Invalid number";
        if (val === 0) return `${label} is required`;
        if (val < 0) return `${label} cannot be negative`;
        if (val < 10) return `${label} must be at least 10cm`;
        if (val > 2000) return `${label} exceeds limit (2000cm)`;
        return undefined;
    };

    const validateQuantity = (val: number): string | undefined => {
        if (isNaN(val)) return "Invalid number";
        if (val < 1) return "Quantity must be at least 1";
        if (!Number.isInteger(val)) return "Must be a whole number";
        if (val > 500) return "Quantity limit exceeded";
        return undefined;
    };

    const validateGathering = (val: number): string | undefined => {
        if (isNaN(val)) return "Invalid number";
        if (val < 1) return "Must be at least 1";
        if (val > 5) return "Maximum 5x gathering";
        return undefined;
    };

    const widthError = validateDimension(width, "Width");
    const heightError = validateDimension(height, "Height");
    const quantityError = validateQuantity(quantity);
    const gatheringError = product === 'curtains' ? validateGathering(gathering) : undefined;
    
    const isValid = !widthError && !heightError && !quantityError && !gatheringError;

    const renderCurtainOptions = () => (
        <>
          <div className="bg-gray-900/30 p-4 rounded-lg border border-gray-700 mb-4">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Layer 1 (Main Curtain)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectInput label="Fabric Type" value={fabric} onChange={e => onConfigChange({ fabric: e.target.value as any })}>
                {Object.keys(PRICING.CURTAINS.FABRIC).map(f => <option key={f} value={f}>{f}</option>)}
              </SelectInput>
              <SelectInput label="Header Style" value={header} onChange={e => onConfigChange({ header: e.target.value as any })}>
                {Object.keys(PRICING.CURTAINS.HEADER).map(h => <option key={h} value={h}>{h}</option>)}
              </SelectInput>
              <NumberInput 
                  label="Gathering Ratio" 
                  value={gathering} 
                  onChange={e => onConfigChange({ gathering: Number(e.target.value) })} 
                  error={gatheringError}
              />
            </div>
          </div>

          <div className="mb-4">
            <CheckboxInput 
              label="Add 2nd Layer (Sheer/Blackout)" 
              checked={hasSecondLayer} 
              onChange={e => onConfigChange({ hasSecondLayer: e.target.checked })} 
            />
          </div>

          {hasSecondLayer && (
            <div className="bg-gray-900/30 p-4 rounded-lg border border-gray-700 mb-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">Layer 2 (Sheer/Blackout)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SelectInput label="Fabric Type" value={fabric2} onChange={e => onConfigChange({ fabric2: e.target.value as any })}>
                  {Object.keys(PRICING.CURTAINS.FABRIC).map(f => <option key={f} value={f}>{f}</option>)}
                </SelectInput>
                <SelectInput label="Header Style" value={header2} onChange={e => onConfigChange({ header2: e.target.value as any })}>
                  {Object.keys(PRICING.CURTAINS.HEADER).map(h => <option key={h} value={h}>{h}</option>)}
                </SelectInput>
                <NumberInput 
                    label="Gathering Ratio" 
                    value={gathering2} 
                    onChange={e => onConfigChange({ gathering2: Number(e.target.value) })} 
                />
              </div>
            </div>
          )}
          
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Add-ons & Accessories</h3>
            <div className="bg-gray-900/50 p-3 rounded-md border border-gray-700">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <CheckboxInput label="🔲 Lining" checked={hasLining} onChange={e => onConfigChange({ hasLining: e.target.checked })} />
                <CheckboxInput label="🌊 Wave Track" checked={hasWaveTrack} onChange={e => onConfigChange({ hasWaveTrack: e.target.checked })} />
                <CheckboxInput label="📏 Wave Tape" checked={hasWaveTape} onChange={e => onConfigChange({ hasWaveTape: e.target.checked })} />
                <CheckboxInput label="🔧 Fixing / Installation" checked={hasFixing} onChange={e => onConfigChange({ hasFixing: e.target.checked })} />
                <CheckboxInput label="🎨 Valance / Pelmet" checked={config.hasValance} onChange={e => onConfigChange({ hasValance: e.target.checked })} />
                <CheckboxInput label="🧲 Tiebacks (Pair)" checked={config.hasTiebacks} onChange={e => onConfigChange({ hasTiebacks: e.target.checked })} />
                <CheckboxInput label="🔌 Motorization" checked={config.hasMotor} onChange={e => onConfigChange({ hasMotor: e.target.checked })} />
                <CheckboxInput label="☀️ Sheer Voile Layer" checked={config.hasSheerLayer} onChange={e => onConfigChange({ hasSheerLayer: e.target.checked })} />
                <CheckboxInput label="🌙 Blackout Lining" checked={config.hasBlackout} onChange={e => onConfigChange({ hasBlackout: e.target.checked })} />
              </div>
            </div>
          </div>
        </>
    );

    const renderBlindOptions = () => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectInput label="Blind Type" value={blindType} onChange={e => onConfigChange({ blindType: e.target.value as any })}>
              {Object.keys(PRICING.BLINDS.TYPE).map(t => <option key={t} value={t}>{t}</option>)}
            </SelectInput>
            <SelectInput label="Material" value={material} onChange={e => onConfigChange({ material: e.target.value as any })}>
              {Object.keys(PRICING.BLINDS.MATERIAL).map(m => <option key={m} value={m}>{m}</option>)}
            </SelectInput>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {blindType === 'Venetian' && (
              <SelectInput label="Slat Size" value={slatSize} onChange={e => onConfigChange({ slatSize: e.target.value as any })}>
                {Object.keys(PRICING.BLINDS.OPTIONS.SLAT_SIZE).map(s => <option key={s} value={s}>{s}</option>)}
              </SelectInput>
            )}
            <SelectInput label="Control Type" value={controlType} onChange={e => onConfigChange({ controlType: e.target.value as any })}>
              {Object.keys(PRICING.BLINDS.OPTIONS.CONTROL_TYPE).map(c => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
          </div>
        </>
    );

    return (
        <div className="bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700">
            <h2 className="text-2xl font-semibold mb-6 text-brand-secondary">1. Add a Window</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
                <ProductButton icon={<CurtainsIcon className="w-6 h-6 mr-2" />} label="Curtains" isActive={product === 'curtains'} onClick={() => { onConfigChange(getDefaultConfig('curtains')); setSelectedTemplate('custom'); }} />
                <ProductButton icon={<BlindsIcon className="w-6 h-6 mr-2" />} label="Blinds" isActive={product === 'blinds'} onClick={() => { onConfigChange(getDefaultConfig('blinds')); setSelectedTemplate('custom'); }} />
            </div>
            
            <div className="mb-6 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-blue-300">⚡ Quick Templates</label>
                    {onOpenSettings && (
                        <button
                            onClick={onOpenSettings}
                            className="text-xs text-blue-400 hover:text-blue-300 underline transition-colors"
                            type="button"
                        >
                            Manage Templates →
                        </button>
                    )}
                </div>
                <select 
                    value={selectedTemplate} 
                    onChange={(e) => {
                        const template = e.target.value;
                        setSelectedTemplate(template);
                        if (template !== 'custom') {
                            const templateConfig = product === 'curtains' 
                                ? getCurtainTemplate(template as CurtainTemplate)
                                : getBlindTemplate(template as BlindTemplate);
                            onConfigChange(templateConfig);
                        }
                    }}
                    className="w-full p-2.5 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 text-white"
                >
                    <option value="custom">Custom Configuration</option>
                    {product === 'curtains' ? (
                        <>
                            <option value="wave-curtain">🌊 Wave Curtain (with Track & Tape)</option>
                            <option value="standard-curtain">📏 Standard Curtain (with Lining)</option>
                            <option value="double-layer">🎭 Double Layer (Curtain + Sheer)</option>
                            <option value="sheer-only">✨ Sheer Only</option>
                        </>
                    ) : (
                        <>
                            <option value="roller-standard">🎚️ Roller Blind (Standard)</option>
                            <option value="venetian-standard">🎛️ Venetian Blind (Aluminum)</option>
                            <option value="vertical-standard">📐 Vertical Blind (Fabric)</option>
                        </>
                    )}
                </select>
                <p className="text-xs text-gray-400 mt-2">Select a template to auto-configure settings, or choose Custom to set manually.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <NumberInput 
                    label="Width (cm)" 
                    value={width} 
                    onChange={e => onConfigChange({ width: Number(e.target.value) })} 
                    error={widthError}
                />
                <NumberInput 
                    label="Height (cm)" 
                    value={height} 
                    onChange={e => onConfigChange({ height: Number(e.target.value) })} 
                    error={heightError}
                />
                <NumberInput 
                    label="Quantity" 
                    value={quantity} 
                    onChange={e => onConfigChange({ quantity: Number(e.target.value) })} 
                    error={quantityError}
                />
            </div>
            <div className="space-y-4 mb-8">
                {product === 'curtains' ? renderCurtainOptions() : renderBlindOptions()}
            </div>
            <button 
                onClick={onAddItem} 
                disabled={!isValid}
                className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-md transition-all duration-200 text-lg mt-8 
                    ${isValid 
                        ? 'bg-brand-secondary text-brand-primary hover:bg-opacity-90' 
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'}`}
            >
                <AddIcon className="w-6 h-6"/>
                Add Window to Quote
            </button>
        </div>
    );
};
