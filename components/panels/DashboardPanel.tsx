import React from 'react';
import { Quote, WindowItem, SavedQuoteMeta, CurrencyCode } from '../../types';

interface DashboardPanelProps {
    windowItems: WindowItem[];
    totalQuote: Quote | null;
    savedQuotes: SavedQuoteMeta[];
    formatCurrency: (amount: number, currency: CurrencyCode) => string;
}

export const DashboardPanel: React.FC<DashboardPanelProps> = ({
    windowItems,
    totalQuote,
    savedQuotes,
    formatCurrency,
}) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Dashboard</h2>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                    <p className="text-gray-400 text-sm">Total Items</p>
                    <p className="text-3xl font-bold text-brand-secondary mt-2">{windowItems.length}</p>
                </div>
                
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                    <p className="text-gray-400 text-sm">Current Quote</p>
                    <p className="text-2xl font-bold text-brand-secondary mt-2">
                        {totalQuote ? formatCurrency(totalQuote.total, 'BHD') : 'N/A'}
                    </p>
                </div>
                
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                    <p className="text-gray-400 text-sm">Saved Quotations</p>
                    <p className="text-3xl font-bold text-brand-secondary mt-2">{savedQuotes.length}</p>
                </div>
            </div>

            {/* Recent Items */}
            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Items</h3>
                {windowItems.length > 0 ? (
                    <div className="space-y-2">
                        {windowItems.slice(-3).reverse().map((item, index) => (
                            <div key={item.id} className="bg-gray-800 p-3 rounded-md text-sm">
                                <p className="text-white font-medium capitalize">{item.product} × {item.quantity}</p>
                                <p className="text-gray-400">{item.width}cm × {item.height}cm</p>
                                <p className="text-brand-secondary font-semibold mt-1">
                                    {formatCurrency(item.result.subtotal, 'BHD')}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-400 text-center py-4">No items added yet</p>
                )}
            </div>

            {/* Quick Stats */}
            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Quote Summary</h3>
                {totalQuote ? (
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-300">
                            <span>Gross Total:</span>
                            <span className="font-medium">{formatCurrency(totalQuote.grossTotal, 'BHD')}</span>
                        </div>
                        {totalQuote.volumeDiscountAmount > 0 && (
                            <div className="flex justify-between text-gray-300">
                                <span>Volume Discount:</span>
                                <span className="font-medium text-red-400">-{formatCurrency(totalQuote.volumeDiscountAmount, 'BHD')}</span>
                            </div>
                        )}
                        <div className="border-t border-gray-600 my-2 pt-2 flex justify-between text-white font-semibold">
                            <span>Total:</span>
                            <span className="text-brand-secondary">{formatCurrency(totalQuote.total, 'BHD')}</span>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400 text-center py-4">No quote data available</p>
                )}
            </div>
        </div>
    );
};
