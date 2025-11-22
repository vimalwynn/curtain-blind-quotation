import React, { useEffect, useState } from 'react';
import { CURRENCIES, CurrencyCode, BusinessSettings, PRICING } from '../../types';

interface SettingsPanelProps {
    taxRate: number;
    onTaxRateChange: (rate: number) => void;
}

const SETTINGS_KEY = 'curtainQuoteManager_settings_v1';
const CUSTOM_FABRIC_KEY = 'curtainQuoteManager_customFabrics_v1';
const BUSINESS_SETTINGS_KEY = 'curtainQuoteManager_businessSettings_v1';
const PRICING_SETTINGS_KEY = 'curtainQuoteManager_pricingSettings_v1';

const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
    companyName: 'ALMADAEN CURTAINS',
    companyAddress: '',
    companyPhone: '',
    companyEmail: '',
    companyWebsite: '',
    validityDays: 30,
    paymentTerms: '50% deposit required upon order confirmation. Balance payable upon completion.',
    termsAndConditions: '1. Prices are valid for the period specified above.\n2. All measurements must be confirmed before production.\n3. Custom orders are non-refundable.\n4. Installation charges may apply separately.\n5. Colors may vary slightly from samples due to fabric batch differences.'
};

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ taxRate, onTaxRateChange }) => {
    const [theme, setTheme] = useState<'dark' | 'light'>((localStorage.getItem('app_theme') as 'dark' | 'light') || 'dark');
    const [defaultGathering, setDefaultGathering] = useState<number>(3);
    const [fabricWidthSheer, setFabricWidthSheer] = useState<number>(280);
    const [fabricWidthOther, setFabricWidthOther] = useState<number>(140);
    const [currency, setCurrency] = useState<CurrencyCode>('BHD');
    const [importError, setImportError] = useState<string | null>(null);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
    const [pricingSettings, setPricingSettings] = useState(PRICING);

    // Load persisted settings
    useEffect(() => {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (parsed.theme) setTheme(parsed.theme);
                if (parsed.defaultGathering) setDefaultGathering(parsed.defaultGathering);
                if (parsed.fabricWidthSheer) setFabricWidthSheer(parsed.fabricWidthSheer);
                if (parsed.fabricWidthOther) setFabricWidthOther(parsed.fabricWidthOther);
                if (parsed.currency) setCurrency(parsed.currency);
            } catch (e) {
                console.warn('Failed to parse saved settings', e);
            }
        }

        const businessRaw = localStorage.getItem(BUSINESS_SETTINGS_KEY);
        if (businessRaw) {
            try {
                const parsed = JSON.parse(businessRaw);
                setBusinessSettings({ ...DEFAULT_BUSINESS_SETTINGS, ...parsed });
            } catch (e) {
                console.warn('Failed to parse business settings', e);
            }
        }

        const pricingRaw = localStorage.getItem(PRICING_SETTINGS_KEY);
        if (pricingRaw) {
            try {
                const parsed = JSON.parse(pricingRaw);
                setPricingSettings({ ...PRICING, ...parsed });
            } catch (e) {
                console.warn('Failed to parse pricing settings', e);
            }
        }
    }, []);

    const saveSettings = () => {
        const payload = { theme, defaultGathering, fabricWidthSheer, fabricWidthOther, currency };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(payload));
        localStorage.setItem(BUSINESS_SETTINGS_KEY, JSON.stringify(businessSettings));
        localStorage.setItem(PRICING_SETTINGS_KEY, JSON.stringify(pricingSettings));
        localStorage.setItem('app_theme', theme);
        document.documentElement.dataset.theme = theme;
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new Event('pricingUpdated'));
        
        setSaveMessage('Settings saved successfully!');
        setTimeout(() => setSaveMessage(null), 3000);
    };

    const exportCustomProducts = () => {
        const raw = localStorage.getItem(CUSTOM_FABRIC_KEY);
        if (!raw) {
            alert('No custom products to export');
            return;
        }
        const blob = new Blob([raw], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'custom_products.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const importCustomProducts = async (file: File | null) => {
        setImportError(null);
        if (!file) return;
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            if (!Array.isArray(parsed)) throw new Error('Invalid format: expected an array');
            // Basic validation
            const ok = parsed.every((p: any) => p.id && p.name && typeof p.actualPrice === 'number');
            if (!ok) throw new Error('Invalid product objects');
            localStorage.setItem(CUSTOM_FABRIC_KEY, JSON.stringify(parsed));
            alert('Imported custom products successfully');
        } catch (e: any) {
            setImportError(e.message || 'Import failed');
        }
    };

    const handleImportClick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.onchange = () => {
            const f = input.files?.[0] || null;
            importCustomProducts(f);
        };
        input.click();
    };

    const resetCustomProducts = () => {
        if (!confirm('Delete all custom products? This cannot be undone.')) return;
        localStorage.removeItem(CUSTOM_FABRIC_KEY);
        alert('Custom products removed');
    };

    const resetAllSettings = () => {
        if (!confirm('Reset all settings to defaults?')) return;
        localStorage.removeItem(SETTINGS_KEY);
        localStorage.removeItem('app_theme');
        setTheme('dark');
        setDefaultGathering(3);
        setFabricWidthSheer(280);
        setFabricWidthOther(140);
        setCurrency('BHD');
        alert('Settings reset');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Settings</h2>
                <div className="flex items-center gap-3">
                    {saveMessage && <span className="text-sm text-green-400">{saveMessage}</span>}
                    <button 
                        onClick={saveSettings}
                        className="px-4 py-2 rounded-md bg-brand-secondary text-brand-primary font-semibold hover:bg-opacity-90 transition-colors"
                    >
                        Save Settings
                    </button>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">General</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Default VAT/Tax Rate (%)</label>
                        <input
                            type="number"
                            value={taxRate}
                            onChange={(e) => onTaxRateChange(Math.max(0, Number(e.target.value)))}
                            min="0"
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                        <p className="text-xs text-gray-400 mt-1">Set the default tax rate for all quotations</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Theme</label>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setTheme('dark')} className={`px-3 py-1 rounded ${theme === 'dark' ? 'bg-brand-secondary text-brand-primary' : 'bg-gray-700 text-gray-300'}`}>Dark</button>
                            <button onClick={() => setTheme('light')} className={`px-3 py-1 rounded ${theme === 'light' ? 'bg-brand-secondary text-brand-primary' : 'bg-gray-700 text-gray-300'}`}>Light</button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Default Gathering Ratio</label>
                        <input type="number" min={1} max={6} value={defaultGathering} onChange={e => setDefaultGathering(Math.max(1, Number(e.target.value)))} className="w-32 p-2 bg-gray-800 border border-gray-600 rounded-md" />
                        <p className="text-xs text-gray-400 mt-1">Used as default when adding new curtain items</p>
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Fabric Defaults</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Sheer Width (cm)</label>
                        <input type="number" value={fabricWidthSheer} onChange={e => setFabricWidthSheer(Math.max(0, Number(e.target.value)))} className="w-36 p-2 bg-gray-800 border border-gray-600 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Other Fabric Width (cm)</label>
                        <input type="number" value={fabricWidthOther} onChange={e => setFabricWidthOther(Math.max(0, Number(e.target.value)))} className="w-36 p-2 bg-gray-800 border border-gray-600 rounded-md" />
                    </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">These widths are used by the calculator when selecting Sheer vs other fabrics</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">💰 Pricing Configuration</h3>
                <p className="text-xs text-gray-400 mb-4">Adjust prices for fabrics, accessories, and system components</p>
                
                <div className="space-y-6">
                    {/* Curtain Fabric Prices */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Curtain Fabrics (per running meter)</h4>
                        <div className="grid grid-cols-3 gap-4">
                            {Object.keys(pricingSettings.CURTAINS.FABRIC).map(fabric => (
                                <div key={fabric}>
                                    <label className="block text-sm text-gray-300 mb-1">{fabric}</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={pricingSettings.CURTAINS.FABRIC[fabric as keyof typeof pricingSettings.CURTAINS.FABRIC].price}
                                        onChange={(e) => setPricingSettings({
                                            ...pricingSettings,
                                            CURTAINS: {
                                                ...pricingSettings.CURTAINS,
                                                FABRIC: {
                                                    ...pricingSettings.CURTAINS.FABRIC,
                                                    [fabric]: {
                                                        ...pricingSettings.CURTAINS.FABRIC[fabric as keyof typeof pricingSettings.CURTAINS.FABRIC],
                                                        price: Number(e.target.value)
                                                    }
                                                }
                                            }
                                        })}
                                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Header Style Multipliers */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Header Style Multipliers</h4>
                        <div className="grid grid-cols-4 gap-4">
                            {Object.keys(pricingSettings.CURTAINS.HEADER).map(header => (
                                <div key={header}>
                                    <label className="block text-sm text-gray-300 mb-1">{header}</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={pricingSettings.CURTAINS.HEADER[header as keyof typeof pricingSettings.CURTAINS.HEADER]}
                                        onChange={(e) => setPricingSettings({
                                            ...pricingSettings,
                                            CURTAINS: {
                                                ...pricingSettings.CURTAINS,
                                                HEADER: {
                                                    ...pricingSettings.CURTAINS.HEADER,
                                                    [header]: Number(e.target.value)
                                                }
                                            }
                                        })}
                                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Curtain Accessories */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Curtain Accessories & System</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Lining (per meter)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={pricingSettings.CURTAINS.LINING_PER_METER}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        CURTAINS: {
                                            ...pricingSettings.CURTAINS,
                                            LINING_PER_METER: Number(e.target.value)
                                        }
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Wave Track (per meter)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={pricingSettings.CURTAINS.ACCESSORIES.WAVE_TRACK_PER_METER}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        CURTAINS: {
                                            ...pricingSettings.CURTAINS,
                                            ACCESSORIES: {
                                                ...pricingSettings.CURTAINS.ACCESSORIES,
                                                WAVE_TRACK_PER_METER: Number(e.target.value)
                                            }
                                        }
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Wave Tape (per meter)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={pricingSettings.CURTAINS.ACCESSORIES.WAVE_TAPE_PER_METER}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        CURTAINS: {
                                            ...pricingSettings.CURTAINS,
                                            ACCESSORIES: {
                                                ...pricingSettings.CURTAINS.ACCESSORIES,
                                                WAVE_TAPE_PER_METER: Number(e.target.value)
                                            }
                                        }
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Stitching Fee (per panel)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={pricingSettings.CURTAINS.ACCESSORIES.STITCHING_FEE_PER_PANEL}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        CURTAINS: {
                                            ...pricingSettings.CURTAINS,
                                            ACCESSORIES: {
                                                ...pricingSettings.CURTAINS.ACCESSORIES,
                                                STITCHING_FEE_PER_PANEL: Number(e.target.value)
                                            }
                                        }
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Fixing / Installation Fee</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={pricingSettings.CURTAINS.ACCESSORIES.FIXING_FEE}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        CURTAINS: {
                                            ...pricingSettings.CURTAINS,
                                            ACCESSORIES: {
                                                ...pricingSettings.CURTAINS.ACCESSORIES,
                                                FIXING_FEE: Number(e.target.value)
                                            }
                                        }
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Blind Prices */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Blind Types (per sq meter)</h4>
                        <div className="grid grid-cols-3 gap-4">
                            {Object.keys(pricingSettings.BLINDS.TYPE).map(type => (
                                <div key={type}>
                                    <label className="block text-sm text-gray-300 mb-1">{type}</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={pricingSettings.BLINDS.TYPE[type as keyof typeof pricingSettings.BLINDS.TYPE]}
                                        onChange={(e) => setPricingSettings({
                                            ...pricingSettings,
                                            BLINDS: {
                                                ...pricingSettings.BLINDS,
                                                TYPE: {
                                                    ...pricingSettings.BLINDS.TYPE,
                                                    [type]: Number(e.target.value)
                                                }
                                            }
                                        })}
                                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Blind Control Options */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Blind Control Options</h4>
                        <div className="grid grid-cols-2 gap-4">
                            {Object.keys(pricingSettings.BLINDS.OPTIONS.CONTROL_TYPE).map(control => (
                                <div key={control}>
                                    <label className="block text-sm text-gray-300 mb-1">{control}</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={pricingSettings.BLINDS.OPTIONS.CONTROL_TYPE[control as keyof typeof pricingSettings.BLINDS.OPTIONS.CONTROL_TYPE]}
                                        onChange={(e) => setPricingSettings({
                                            ...pricingSettings,
                                            BLINDS: {
                                                ...pricingSettings.BLINDS,
                                                OPTIONS: {
                                                    ...pricingSettings.BLINDS.OPTIONS,
                                                    CONTROL_TYPE: {
                                                        ...pricingSettings.BLINDS.OPTIONS.CONTROL_TYPE,
                                                        [control]: Number(e.target.value)
                                                    }
                                                }
                                            }
                                        })}
                                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Base Labor & Volume Discounts */}
                    <div>
                        <h4 className="text-md font-medium text-gray-200 mb-3">Labor & Discounts</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Base Labor Fee</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={pricingSettings.BASE_LABOR_FEE}
                                    onChange={(e) => setPricingSettings({
                                        ...pricingSettings,
                                        BASE_LABOR_FEE: Number(e.target.value)
                                    })}
                                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">⚠️ Volume discounts and tier multipliers require app reload to take effect</p>
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Currency</h3>
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Currency</label>
                    <select value={currency} onChange={e => setCurrency(e.target.value as CurrencyCode)} className="w-48 p-2 bg-gray-800 border border-gray-600 rounded-md">
                        {Object.keys(CURRENCIES).map(k => (
                            <option key={k} value={k}>{CURRENCIES[k as CurrencyCode].name} ({k})</option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-400">Application-wide currency used for display</p>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Company Information</h3>
                <p className="text-xs text-gray-400 mb-4">This information will appear on PDF quotations</p>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Company Name</label>
                        <input
                            type="text"
                            value={businessSettings.companyName}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, companyName: e.target.value })}
                            placeholder="Your Company Name"
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Address</label>
                        <input
                            type="text"
                            value={businessSettings.companyAddress}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, companyAddress: e.target.value })}
                            placeholder="Company Address"
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
                            <input
                                type="text"
                                value={businessSettings.companyPhone}
                                onChange={(e) => setBusinessSettings({ ...businessSettings, companyPhone: e.target.value })}
                                placeholder="+123 456 7890"
                                className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                            <input
                                type="email"
                                value={businessSettings.companyEmail}
                                onChange={(e) => setBusinessSettings({ ...businessSettings, companyEmail: e.target.value })}
                                placeholder="info@company.com"
                                className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Website</label>
                        <input
                            type="text"
                            value={businessSettings.companyWebsite}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, companyWebsite: e.target.value })}
                            placeholder="www.yourcompany.com"
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Quotation Settings</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Validity Period (Days)</label>
                        <input
                            type="number"
                            min="1"
                            value={businessSettings.validityDays}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, validityDays: Math.max(1, Number(e.target.value)) })}
                            className="w-32 p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">How long the quotation remains valid</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Payment Terms</label>
                        <textarea
                            value={businessSettings.paymentTerms}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, paymentTerms: e.target.value })}
                            rows={3}
                            placeholder="Enter payment terms..."
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">Payment conditions and requirements</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Terms & Conditions</label>
                        <textarea
                            value={businessSettings.termsAndConditions}
                            onChange={(e) => setBusinessSettings({ ...businessSettings, termsAndConditions: e.target.value })}
                            rows={6}
                            placeholder="Enter terms and conditions..."
                            className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none font-mono text-sm"
                        />
                        <p className="text-xs text-gray-400 mt-1">Standard terms and conditions for quotations</p>
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Data</h3>
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <button onClick={exportCustomProducts} className="px-3 py-1.5 rounded bg-brand-secondary text-brand-primary">Export Custom Products</button>
                        <button onClick={handleImportClick} className="px-3 py-1.5 rounded bg-gray-700 text-gray-300 hover:bg-gray-600">Import Custom Products</button>
                        <button onClick={resetCustomProducts} className="px-3 py-1.5 rounded bg-red-600 text-white">Delete Custom Products</button>
                    </div>
                    {importError && <p className="text-sm text-red-400">Import error: {importError}</p>}
                    <div className="pt-2 border-t border-gray-700">
                        <button onClick={resetAllSettings} className="px-3 py-1.5 rounded bg-gray-700 text-gray-300 hover:bg-gray-600">Reset App Defaults</button>
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-3">About</h3>
                <div className="space-y-2 text-sm text-gray-300">
                    <p><strong>Application:</strong> Curtain & Blind Quotation Tool</p>
                    <p><strong>Version:</strong> 1.0.0</p>
                    <p className="text-gray-400 mt-4">Professional quotation management system for window treatments.</p>
                </div>
            </div>
        </div>
    );
};
