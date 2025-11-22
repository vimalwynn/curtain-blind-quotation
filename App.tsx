import React, { useState, useEffect, useCallback } from 'react';
import { Quote, WindowItemConfig, WindowItem, SavedQuoteMeta, SavedQuoteState, getDefaultConfig, getCurrentPricing, CurrencyCode, CURRENCIES } from './types';
import { formatCurrency } from './utils/currency';
import { generateQuotationPDF, printQuotationPDF } from './utils/pdfGenerator';
import { calculateCurtainMeasurements } from './utils/curtainCalculator';
import { SidePanel, SidePanelTab } from './components/SidePanel';
import { DashboardPanel } from './components/panels/DashboardPanel';
import { QuotationsPanel } from './components/panels/QuotationsPanel';
import { TemplatesPanel } from './components/panels/TemplatesPanel';
import { SettingsPanel } from './components/panels/SettingsPanel';
import { ProductsPanel } from './components/panels/ProductsPanel';
import { QuoteCalculator } from './components/QuoteCalculator';
import { QuoteItemsList } from './components/QuoteItemsList';
import { QuoteSummary } from './components/QuoteSummary';
import { SaveQuoteModal } from './components/modals/SaveQuoteModal';
import { LoadQuoteModal } from './components/modals/LoadQuoteModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';

const STORAGE_MANAGER_KEY = 'curtainQuoteManager_v2';
const getQuoteStorageKey = (id: string) => `curtainQuote_${id}`;

const App: React.FC = () => {
  const PRICING = getCurrentPricing();
  const [currentItemConfig, setCurrentItemConfig] = useState<WindowItemConfig>(getDefaultConfig('curtains'));
  const [windowItems, setWindowItems] = useState<WindowItem[]>([]);
  const [totalQuote, setTotalQuote] = useState<Quote | null>(null);
  const [currency] = useState<CurrencyCode>('BHD');
  
  const [sidePanel, setSidePanel] = useState(false);
  const [activeSideTab, setActiveSideTab] = useState<SidePanelTab>('quotation');
  
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [taxRate, setTaxRate] = useState<number>(0);

  const [notification, setNotification] = useState<string | null>(null);
  const [savedQuotes, setSavedQuotes] = useState<SavedQuoteMeta[]>([]);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
  const [quoteToDeleteId, setQuoteToDeleteId] = useState<string | null>(null);
  const [currentLoadedQuote, setCurrentLoadedQuote] = useState<SavedQuoteMeta | null>(null);

  const handleConfigChange = (updates: Partial<WindowItemConfig>) => {
    setCurrentItemConfig(prev => ({ ...prev, ...updates }));
  };

  const fetchSavedQuotes = useCallback(() => {
    const managerData = localStorage.getItem(STORAGE_MANAGER_KEY);
    if (managerData) {
        setSavedQuotes(JSON.parse(managerData));
    } else {
        setSavedQuotes([]);
    }
  }, []);

  useEffect(() => {
    fetchSavedQuotes();
  }, [fetchSavedQuotes]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string) => {
    setNotification(message);
  };

  const handleClearQuote = () => {
    setWindowItems([]);
    setDiscountValue(0);
    setDiscountType('percent');
    setCurrentItemConfig(getDefaultConfig('curtains'));
    setCurrentLoadedQuote(null);
    showNotification('Quotation cleared successfully!');
  };

  const handleSaveQuote = (name: string, customerName: string, customerPhone: string, customerEmail: string, customerAddress: string) => {
    if (!name.trim() || windowItems.length === 0) return;
    
    const newQuoteId = new Date().getTime().toString();
    const newQuoteMeta: SavedQuoteMeta = {
        id: newQuoteId,
        name,
        timestamp: Date.now(),
        customerName,
        customerPhone,
        customerEmail,
        customerAddress,
    };
    
    const stateToSave: SavedQuoteState = {
      items: windowItems, discountValue, discountType, taxRate
    };

    const currentQuotes = [...savedQuotes, newQuoteMeta];
    localStorage.setItem(STORAGE_MANAGER_KEY, JSON.stringify(currentQuotes));
    localStorage.setItem(getQuoteStorageKey(newQuoteId), JSON.stringify(stateToSave));
    
    setSavedQuotes(currentQuotes);
    const successMessage = customerName.trim() 
      ? `Quotation "${name}" for ${customerName} saved successfully!`
      : `Quotation "${name}" saved successfully!`;
    showNotification(successMessage);
    setIsSaveModalOpen(false);
  };

  const handleLoadQuote = (id: string) => {
    const savedData = localStorage.getItem(getQuoteStorageKey(id));
    if (savedData) {
      const savedState: SavedQuoteState = JSON.parse(savedData);
      const quoteMeta = savedQuotes.find(q => q.id === id);
      setWindowItems(savedState.items);
      setDiscountValue(savedState.discountValue);
      setDiscountType(savedState.discountType);
      setTaxRate(savedState.taxRate);
      setCurrentLoadedQuote(quoteMeta || null);
      setActiveSideTab('quotation');
      showNotification('Quote loaded successfully!');
      setIsLoadModalOpen(false);
    } else {
      showNotification('Error: Could not find quote data.');
    }
  };

  const handleDeleteQuote = (id: string) => {
    const updatedQuotes = savedQuotes.filter(q => q.id !== id);
    localStorage.setItem(STORAGE_MANAGER_KEY, JSON.stringify(updatedQuotes));
    localStorage.removeItem(getQuoteStorageKey(id));
    setSavedQuotes(updatedQuotes);
    showNotification('Quote deleted.');
  };

  const handleRequestDelete = (id: string) => {
    setQuoteToDeleteId(id);
    setIsLoadModalOpen(false);
    setIsDeleteConfirmModalOpen(true);
  };
  
  const handleConfirmDeletion = () => {
    if (quoteToDeleteId) {
      handleDeleteQuote(quoteToDeleteId);
    }
    setIsDeleteConfirmModalOpen(false);
    setQuoteToDeleteId(null);
  };

  const handleExportPDF = () => {
    if (totalQuote) {
      generateQuotationPDF(
        totalQuote,
        windowItems,
        discountValue,
        discountType,
        taxRate,
        currency,
        formatCurrency,
        currentLoadedQuote || undefined
      );
    }
  };

  const handleExportSavedQuotePDF = (id: string) => {
    const savedData = localStorage.getItem(getQuoteStorageKey(id));
    const quoteMeta = savedQuotes.find(q => q.id === id);
    
    if (savedData && quoteMeta) {
      const savedState: SavedQuoteState = JSON.parse(savedData);
      
      // Recalculate quote totals
      const totalQuantity = savedState.items.reduce((sum, item) => sum + item.quantity, 0);
      const grossTotal = savedState.items.reduce((sum, item) => sum + item.result.subtotal, 0);
      
      let volumeDiscountPercent = 0;
      const applicableDiscount = [...PRICING.VOLUME_DISCOUNTS]
        .reverse()
        .find(discount => totalQuantity >= discount.minQuantity);
      
      if (applicableDiscount) {
        volumeDiscountPercent = applicableDiscount.discountPercent;
      }

      const volumeDiscountAmount = grossTotal * (volumeDiscountPercent / 100);
      const subtotal = grossTotal - volumeDiscountAmount;

      let manualDiscountAmount = 0;
      if (savedState.discountType === 'percent') {
        manualDiscountAmount = subtotal * (savedState.discountValue / 100);
      } else {
        manualDiscountAmount = savedState.discountValue;
      }
      manualDiscountAmount = Math.min(subtotal, manualDiscountAmount);

      const totalAfterDiscount = subtotal - manualDiscountAmount;
      const taxAmount = totalAfterDiscount * (savedState.taxRate / 100);
      const total = totalAfterDiscount + taxAmount;

      const quoteData: Quote = {
        grossTotal,
        volumeDiscountAmount,
        volumeDiscountPercent,
        subtotal,
        manualDiscountAmount,
        taxAmount,
        total,
        breakdown: []
      };

      generateQuotationPDF(
        quoteData,
        savedState.items,
        savedState.discountValue,
        savedState.discountType,
        savedState.taxRate,
        currency,
        formatCurrency,
        quoteMeta
      );
      
      showNotification('PDF downloaded successfully!');
    } else {
      showNotification('Error: Could not find quote data.');
    }
  };

  const handlePrintSavedQuote = (id: string) => {
    const savedData = localStorage.getItem(getQuoteStorageKey(id));
    const quoteMeta = savedQuotes.find(q => q.id === id);
    
    if (savedData && quoteMeta) {
      const savedState: SavedQuoteState = JSON.parse(savedData);
      
      // Recalculate quote totals
      const totalQuantity = savedState.items.reduce((sum, item) => sum + item.quantity, 0);
      const grossTotal = savedState.items.reduce((sum, item) => sum + item.result.subtotal, 0);
      
      let volumeDiscountPercent = 0;
      const applicableDiscount = [...PRICING.VOLUME_DISCOUNTS]
        .reverse()
        .find(discount => totalQuantity >= discount.minQuantity);
      
      if (applicableDiscount) {
        volumeDiscountPercent = applicableDiscount.discountPercent;
      }

      const volumeDiscountAmount = grossTotal * (volumeDiscountPercent / 100);
      const subtotal = grossTotal - volumeDiscountAmount;

      let manualDiscountAmount = 0;
      if (savedState.discountType === 'percent') {
        manualDiscountAmount = subtotal * (savedState.discountValue / 100);
      } else {
        manualDiscountAmount = savedState.discountValue;
      }
      manualDiscountAmount = Math.min(subtotal, manualDiscountAmount);

      const totalAfterDiscount = subtotal - manualDiscountAmount;
      const taxAmount = totalAfterDiscount * (savedState.taxRate / 100);
      const total = totalAfterDiscount + taxAmount;

      const quoteData: Quote = {
        grossTotal,
        volumeDiscountAmount,
        volumeDiscountPercent,
        subtotal,
        manualDiscountAmount,
        taxAmount,
        total,
        breakdown: []
      };

      printQuotationPDF(
        quoteData,
        savedState.items,
        savedState.discountValue,
        savedState.discountType,
        savedState.taxRate,
        currency,
        formatCurrency,
        quoteMeta
      );
    } else {
      showNotification('Error: Could not find quote data.');
    }
  };


  const calculateTotalQuote = useCallback(() => {
    if (windowItems.length === 0) {
      setTotalQuote(null);
      return;
    }

    const totalQuantity = windowItems.reduce((sum, item) => sum + item.quantity, 0);
    const grossTotal = windowItems.reduce((sum, item) => sum + item.result.subtotal, 0);
    const combinedBreakdown = windowItems.reduce((acc, item) => [...acc, ...item.result.breakdown], [] as { item: string; cost: number }[]);

    let volumeDiscountPercent = 0;
    const applicableDiscount = [...PRICING.VOLUME_DISCOUNTS]
        .reverse()
        .find(discount => totalQuantity >= discount.minQuantity);
    
    if (applicableDiscount) {
        volumeDiscountPercent = applicableDiscount.discountPercent;
    }

    const volumeDiscountAmount = grossTotal * (volumeDiscountPercent / 100);
    const subtotal = grossTotal - volumeDiscountAmount;

    let manualDiscountAmount = 0;
    if (discountType === 'percent') {
        manualDiscountAmount = subtotal * (discountValue / 100);
    } else {
        manualDiscountAmount = discountValue;
    }
    manualDiscountAmount = Math.min(subtotal, manualDiscountAmount);

    const totalAfterDiscount = subtotal - manualDiscountAmount;
    const taxAmount = totalAfterDiscount * (taxRate / 100);
    const total = totalAfterDiscount + taxAmount;

    setTotalQuote({ grossTotal, volumeDiscountAmount, subtotal, manualDiscountAmount, taxAmount, total, breakdown: combinedBreakdown, volumeDiscountPercent });
  }, [windowItems, discountValue, discountType, taxRate]);

  useEffect(() => {
    calculateTotalQuote();
  }, [calculateTotalQuote]);


  const addWindowToQuote = () => {
    let singleItemTotal = 0;
    const singleItemBreakdown: { item: string; cost: number }[] = [];
    let tier = 1;
    const { product, width, height, quantity, fabric, header, hasLining, gathering, hasSecondLayer, fabric2, header2, gathering2, hasWaveTrack, hasWaveTape, hasFixing, blindType, material, slatSize, controlType } = currentItemConfig;
    const area = (width * height) / 10000;

    if (product === 'curtains') {
        const fabricData = PRICING.CURTAINS.FABRIC[fabric];
        tier = fabricData.tier;

        // Layer 1 calculation
        const curtainCalc = calculateCurtainMeasurements(width, height, gathering, fabric, hasLining);
        const fabricLengthInMeters = curtainCalc.meterBreakdown.totalFabric;
        const fabricCost = fabricLengthInMeters * fabricData.price;
        
        singleItemBreakdown.push({ 
            item: `${fabric} Fabric - Layer 1 (${fabricLengthInMeters.toFixed(3)}m | ${curtainCalc.fabricWidthsNeeded} rolls × ${curtainCalc.fabricLengthPerPanel.toFixed(3)}m)`, 
            cost: fabricCost 
        });

        singleItemTotal += fabricCost;
        const headerMultiplier = PRICING.CURTAINS.HEADER[header];
        if (headerMultiplier > 1.0) {
            const headerSurcharge = fabricCost * (headerMultiplier - 1);
            singleItemBreakdown.push({ item: `${header} Style Surcharge - Layer 1`, cost: headerSurcharge });
            singleItemTotal += headerSurcharge;
        }

        // Layer 2 calculation if enabled
        if (hasSecondLayer) {
            const fabricData2 = PRICING.CURTAINS.FABRIC[fabric2];
            const curtainCalc2 = calculateCurtainMeasurements(width, height, gathering2, fabric2, false);
            const fabricLengthInMeters2 = curtainCalc2.meterBreakdown.totalFabric;
            const fabricCost2 = fabricLengthInMeters2 * fabricData2.price;
            
            singleItemBreakdown.push({ 
                item: `${fabric2} Fabric - Layer 2 (${fabricLengthInMeters2.toFixed(3)}m | ${curtainCalc2.fabricWidthsNeeded} rolls × ${curtainCalc2.fabricLengthPerPanel.toFixed(3)}m)`, 
                cost: fabricCost2 
            });

            singleItemTotal += fabricCost2;
            const headerMultiplier2 = PRICING.CURTAINS.HEADER[header2];
            if (headerMultiplier2 > 1.0) {
                const headerSurcharge2 = fabricCost2 * (headerMultiplier2 - 1);
                singleItemBreakdown.push({ item: `${header2} Style Surcharge - Layer 2`, cost: headerSurcharge2 });
                singleItemTotal += headerSurcharge2;
            }
        }

        // Lining calculation - matches total fabric quantity from all layers
        if (hasLining) {
            let totalLiningMeters = curtainCalc.meterBreakdown.totalLining;
            if (hasSecondLayer) {
                const curtainCalc2 = calculateCurtainMeasurements(width, height, gathering2, fabric2, true);
                totalLiningMeters += curtainCalc2.meterBreakdown.totalLining;
            }
            const liningCost = totalLiningMeters * PRICING.CURTAINS.LINING_PER_METER;
            singleItemBreakdown.push({ item: `Lining (${totalLiningMeters.toFixed(3)}m)`, cost: liningCost });
            singleItemTotal += liningCost;
        }
        const stitchingCost = PRICING.CURTAINS.ACCESSORIES.STITCHING_FEE_PER_PANEL;
        singleItemBreakdown.push({ item: 'Stitching', cost: stitchingCost });
        singleItemTotal += stitchingCost;
        if (hasWaveTrack) {
            const waveTrackCost = (width / 100) * PRICING.CURTAINS.ACCESSORIES.WAVE_TRACK_PER_METER;
            singleItemBreakdown.push({ item: 'Wave Track', cost: waveTrackCost });
            singleItemTotal += waveTrackCost;
        }
        if (hasWaveTape) {
            const waveTapeCost = (width / 100) * PRICING.CURTAINS.ACCESSORIES.WAVE_TAPE_PER_METER;
            singleItemBreakdown.push({ item: 'Wave Tape', cost: waveTapeCost });
            singleItemTotal += waveTapeCost;
        }
        if (hasFixing) {
            singleItemBreakdown.push({ item: 'Fixing / Installation', cost: PRICING.CURTAINS.ACCESSORIES.FIXING_FEE });
            singleItemTotal += PRICING.CURTAINS.ACCESSORIES.FIXING_FEE;
        }
    } else { // Blinds
        const materialData = PRICING.BLINDS.MATERIAL[material];
        tier = materialData.tier;
        let baseBlindCost = area * PRICING.BLINDS.TYPE[blindType];
        singleItemBreakdown.push({ item: `${blindType} Blind (${area.toFixed(2)} m²)`, cost: baseBlindCost });
        if (blindType === 'Venetian') {
            const slatMultiplier = PRICING.BLINDS.OPTIONS.SLAT_SIZE[slatSize];
            if (slatMultiplier > 1.0) {
                const slatSurcharge = baseBlindCost * (slatMultiplier - 1);
                singleItemBreakdown.push({ item: `${slatSize} Slat Surcharge`, cost: slatSurcharge });
                baseBlindCost += slatSurcharge;
            }
        }
        const materialMultiplier = materialData.multiplier;
        if (materialMultiplier > 1.0) {
            const materialSurcharge = baseBlindCost * (materialMultiplier - 1);
            singleItemBreakdown.push({ item: `${material} Material Surcharge`, cost: materialSurcharge });
            singleItemTotal += materialSurcharge;
        }
        singleItemTotal += baseBlindCost;
        const controlSurcharge = PRICING.BLINDS.OPTIONS.CONTROL_TYPE[controlType];
        if (controlSurcharge > 0) {
            singleItemBreakdown.push({ item: `${controlType} Control`, cost: controlSurcharge });
            singleItemTotal += controlSurcharge;
        }
    }

    const laborMultiplier = (PRICING.LABOR_TIER_MULTIPLIER as any)[tier] || 1.0;
    const baseLaborFee = PRICING.BASE_LABOR_FEE * laborMultiplier;
    singleItemBreakdown.unshift({ item: `Base Labor (Tier ${tier})`, cost: baseLaborFee });
    singleItemTotal += baseLaborFee;

    const newItem: WindowItem = {
        ...currentItemConfig,
        id: new Date().toISOString() + Math.random(),
        result: {
            subtotal: singleItemTotal * quantity,
            breakdown: singleItemBreakdown.map(item => ({...item, cost: item.cost * quantity})),
        }
    };
    setWindowItems(prev => [...prev, newItem]);
  };
  
  const handleRemoveItem = (id: string) => {
    setWindowItems(prev => prev.filter(item => item.id !== id));
  };
  
  const quoteToDelete = quoteToDeleteId ? savedQuotes.find(q => q.id === quoteToDeleteId) : null;

  return (
    <>
    <div className="flex min-h-screen bg-gray-900 text-gray-200 font-sans">
      {/* Side Panel */}
      <SidePanel
        isOpen={sidePanel}
        onToggle={() => setSidePanel(!sidePanel)}
        activeTab={activeSideTab}
        onTabChange={setActiveSideTab}
      />

      {/* Main Content */}
      <div className="flex-1">
        {notification && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-brand-secondary text-brand-primary font-semibold py-2 px-6 rounded-full shadow-lg z-50">
            {notification}
          </div>
        )}
        
        <div className="p-4 sm:p-6 md:p-8">
          {activeSideTab === 'quotation' && (
            <>
              <header className="text-center mb-8">
                <div className="flex items-center justify-center gap-4 mb-2">
                  <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Curtain & Blind Quotation</h1>
                  {currentLoadedQuote && (
                    <span className="px-4 py-2 bg-brand-secondary text-brand-primary text-lg font-bold rounded-lg shadow-lg">
                      {currentLoadedQuote.name}
                    </span>
                  )}
                </div>
                <p className="text-lg text-gray-400 mt-2">Instant price estimates for your window treatments.</p>
              </header>

              <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  
                  <div className="lg:col-span-3 space-y-8">
                    <QuoteCalculator 
                        config={currentItemConfig}
                        onConfigChange={handleConfigChange}
                        onAddItem={addWindowToQuote}
                        onOpenSettings={() => {
                            setSidePanel(true);
                            setActiveSideTab('templates');
                        }}
                    />
                    <QuoteItemsList items={windowItems} onRemoveItem={handleRemoveItem} currency={currency} formatCurrency={formatCurrency} />
                  </div>
                  
                  <div className="lg:col-span-2">
                    <QuoteSummary 
                        totalQuote={totalQuote}
                        discountValue={discountValue}
                        onDiscountValueChange={setDiscountValue}
                        discountType={discountType}
                        onDiscountTypeChange={setDiscountType}
                        taxRate={taxRate}
                        onTaxRateChange={setTaxRate}
                        onSave={() => setIsSaveModalOpen(true)}
                        onLoad={() => setIsLoadModalOpen(true)}
                        onExportPDF={handleExportPDF}
                        onClear={handleClearQuote}
                        canSave={windowItems.length > 0}
                        canLoad={savedQuotes.length > 0}
                        currency={currency}
                        formatCurrency={formatCurrency}
                        currentConfig={currentItemConfig}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {activeSideTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto">
              <DashboardPanel
                windowItems={windowItems}
                totalQuote={totalQuote}
                savedQuotes={savedQuotes}
                formatCurrency={formatCurrency}
              />
            </div>
          )}

          {activeSideTab === 'quotations' && (
            <div className="max-w-4xl mx-auto">
              <QuotationsPanel
                savedQuotes={savedQuotes}
                onLoadQuote={handleLoadQuote}
                onDeleteQuote={handleRequestDelete}
                onExportPDF={handleExportSavedQuotePDF}
                onPrintPDF={handlePrintSavedQuote}
              />
            </div>
          )}

          {activeSideTab === 'templates' && (
            <div className="max-w-4xl mx-auto">
              <TemplatesPanel />
            </div>
          )}

          {activeSideTab === 'settings' && (
            <div className="max-w-4xl mx-auto">
              <SettingsPanel
                taxRate={taxRate}
                onTaxRateChange={setTaxRate}
              />
            </div>
          )}

          {activeSideTab === 'products' && (
            <div className="max-w-4xl mx-auto">
              <ProductsPanel />
            </div>
          )}
        </div>
      </div>
    </div>
    
    <SaveQuoteModal 
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveQuote}
    />
    <LoadQuoteModal
        isOpen={isLoadModalOpen}
        onClose={() => setIsLoadModalOpen(false)}
        savedQuotes={savedQuotes}
        onLoad={handleLoadQuote}
        onDelete={handleRequestDelete}
    />
    <DeleteConfirmModal
        isOpen={isDeleteConfirmModalOpen}
        onClose={() => setIsDeleteConfirmModalOpen(false)}
        onConfirm={handleConfirmDeletion}
        quoteToDelete={quoteToDelete}
    />
    </>
  );
};

export default App;