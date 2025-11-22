
import React from 'react';
import { Quote, CurrencyCode, SavedQuoteMeta, WindowItemConfig } from '../types';
import { CalculatorIcon, SaveIcon, FolderIcon, DownloadIcon, TrashIcon } from './Icons';
import { ActionButton } from './ui/Buttons';

const QuoteSummaryRow: React.FC<{label: string, value: number, isNegative?: boolean, formattedValue: string}> = ({ label, value, isNegative = false, formattedValue }) => (
    <div className="flex justify-between items-center text-sm">
        <span className="text-gray-400">{label}</span>
        <span className={`font-medium ${isNegative ? 'text-red-400' : 'text-gray-200'}`}>
            {isNegative ? '-' : ''}{formattedValue}
        </span>
    </div>
);

interface QuoteSummaryProps {
    totalQuote: Quote | null;
    discountValue: number;
    onDiscountValueChange: (value: number) => void;
    discountType: 'percent' | 'fixed';
    onDiscountTypeChange: (type: 'percent' | 'fixed') => void;
    taxRate: number;
    onTaxRateChange: (rate: number) => void;
    onSave: () => void;
    onLoad: () => void;
    onExportPDF: () => void;
    onClear: () => void;
    canSave: boolean;
    canLoad: boolean;
    currency: CurrencyCode;
    formatCurrency: (amount: number, currency: CurrencyCode) => string;
    currentConfig?: WindowItemConfig;
}

export const QuoteSummary: React.FC<QuoteSummaryProps> = ({
    totalQuote,
    discountValue, onDiscountValueChange,
    discountType, onDiscountTypeChange,
    taxRate, onTaxRateChange,
    onSave, onLoad, onExportPDF, onClear,
    canSave, canLoad,
    currency,
    formatCurrency,
    currentConfig,
}) => {
    return (
        <div className="space-y-6">
           <div className="bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700 h-fit sticky top-8">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-semibold text-brand-secondary">3. Your Estimate</h2>
                 <div className="flex items-center gap-2">
                     <ActionButton icon={<DownloadIcon />} onClick={onExportPDF} disabled={!totalQuote} aria-label="Export PDF" />
                     <ActionButton icon={<SaveIcon />} onClick={onSave} disabled={!canSave} aria-label="Save Quote" />
                     <ActionButton icon={<FolderIcon />} onClick={onLoad} disabled={!canLoad} aria-label="Manage Quotes" />
                     <ActionButton icon={<TrashIcon />} onClick={onClear} disabled={!canSave} aria-label="Clear Quote" />
                 </div>
              </div>
              {totalQuote ? (
                 <div className="space-y-4">
                  <div className="bg-gray-900 p-4 sm:p-6 rounded-lg space-y-3">
                      <QuoteSummaryRow label="Gross Total" value={totalQuote.grossTotal} formattedValue={formatCurrency(totalQuote.grossTotal, currency)} />
                      {totalQuote.volumeDiscountAmount > 0 && <QuoteSummaryRow label={`Volume Discount (${totalQuote.volumeDiscountPercent}%)`} value={-totalQuote.volumeDiscountAmount} isNegative={true} formattedValue={formatCurrency(totalQuote.volumeDiscountAmount, currency)} />}
                      <div className="border-t border-gray-700 my-2"></div>
                      <QuoteSummaryRow label="Subtotal" value={totalQuote.subtotal} formattedValue={formatCurrency(totalQuote.subtotal, currency)} />
                      
                      <div className="pt-2 space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-xs font-medium text-gray-400 mb-1">Manual Discount</label>
                                  <div className="flex">
                                      <input type="number" value={discountValue} onChange={e => onDiscountValueChange(Math.max(0, Number(e.target.value)))} min="0" className="w-full p-2 text-sm bg-gray-700 border border-gray-600 rounded-l-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200" />
                                      <select value={discountType} onChange={e => onDiscountTypeChange(e.target.value as any)} className="p-2 text-sm bg-gray-600 border border-gray-600 rounded-r-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 border-l-0">
                                          <option value="percent">%</option>
                                          <option value="fixed">{currency === 'BHD' ? 'BHD' : '$'}</option>
                                      </select>
                                  </div>
                              </div>
                               <div>
                                   <label className="block text-xs font-medium text-gray-400 mb-1">VAT / Tax (%)</label>
                                   <input type="number" value={taxRate} onChange={e => onTaxRateChange(Math.max(0, Number(e.target.value)))} min="0" className="w-full p-2 text-sm bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200" />
                               </div>
                          </div>
                      </div>

                      {totalQuote.manualDiscountAmount > 0 && <QuoteSummaryRow label={`Manual Discount`} value={-totalQuote.manualDiscountAmount} isNegative={true} formattedValue={formatCurrency(totalQuote.manualDiscountAmount, currency)} />}
                      {totalQuote.taxAmount > 0 && <QuoteSummaryRow label={`VAT / Tax (${taxRate}%)`} value={totalQuote.taxAmount} formattedValue={formatCurrency(totalQuote.taxAmount, currency)} />}
                      
                      <div className="border-t border-gray-700 my-3"></div>
                      
                      <div className="flex justify-between items-center text-2xl font-bold">
                          <span className="text-white">Total</span>
                          <span className="text-brand-secondary tracking-tight">{formatCurrency(totalQuote.total, currency)}</span>
                      </div>
                  </div>
              </div>
           ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 py-16">
                  <CalculatorIcon className="w-16 h-16 mb-4"/>
                  <p className="text-lg">Your quote will appear here.</p>
                  <p>Add one or more windows to get started.</p>
              </div>
           )}
            </div>
        </div>
    );
};
