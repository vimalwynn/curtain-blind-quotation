
import React, { useState } from 'react';
import { WindowItem, CurrencyCode } from '../types';
import { TrashIcon, ChevronDownIcon } from './Icons';

interface QuoteItemsListProps {
    items: WindowItem[];
    onRemoveItem: (id: string) => void;
    currency: CurrencyCode;
    formatCurrency: (amount: number, currency: CurrencyCode) => string;
}

export const QuoteItemsList: React.FC<QuoteItemsListProps> = ({ items, onRemoveItem, currency, formatCurrency }) => {
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

    const toggleExpandItem = (id: string) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    if (items.length === 0) {
        return null;
    }

    return (
        <div className="bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700">
            <h2 className="text-2xl font-semibold mb-6 text-brand-secondary">2. Quote Items</h2>
            <div className="space-y-4">
                {items.map((item, index) => (
                   <div key={item.id} className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
                        <div className="p-4 flex justify-between items-center cursor-pointer" onClick={() => toggleExpandItem(item.id)}>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center justify-center w-8 h-8 bg-brand-secondary text-brand-primary font-bold rounded-full flex-shrink-0">
                                    {index + 1}
                                </div>
                                <div>
                                    <p className="font-semibold text-white capitalize">Window {index + 1}</p>
                                    <p className="text-sm text-gray-400">{item.product} (x{item.quantity})</p>
                                    <p className="text-xs text-gray-500">{item.width}cm x {item.height}cm</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="font-semibold text-lg text-white">{formatCurrency(item.result.subtotal, currency)}</span>
                                <button onClick={(e) => { e.stopPropagation(); onRemoveItem(item.id); }} className="p-1 text-gray-400 hover:text-red-400 transition-colors">
                                    <TrashIcon className="w-5 h-5"/>
                                </button>
                                 <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${expandedItems.has(item.id) ? 'rotate-180' : ''}`} />
                            </div>
                        </div>
                        {expandedItems.has(item.id) && (
                            <div className="px-4 pb-4 border-t border-gray-700">
                                 <h3 className="text-md font-semibold text-gray-300 mt-4 mb-2">Item Breakdown:</h3>
                                <ul className="space-y-2">
                                    {item.result.breakdown.map((bdItem, bdIndex) => (
                                        <li key={bdIndex} className="flex justify-between items-center bg-gray-700/50 p-2 rounded-md text-sm">
                                            <span className="text-gray-300">{bdItem.item}</span>
                                            <span className="font-medium text-gray-200">{formatCurrency(bdItem.cost, currency)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                   </div>
                ))}
            </div>
        </div>
    );
};
