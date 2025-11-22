import React from 'react';
import { SavedQuoteMeta } from '../../types';
import { TrashIcon } from '../Icons';

interface QuotationsPanelProps {
    savedQuotes: SavedQuoteMeta[];
    onLoadQuote: (id: string) => void;
    onDeleteQuote: (id: string) => void;
    onExportPDF: (id: string) => void;
    onPrintPDF: (id: string) => void;
}

export const QuotationsPanel: React.FC<QuotationsPanelProps> = ({ savedQuotes, onLoadQuote, onDeleteQuote, onExportPDF, onPrintPDF }) => {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white">Saved Quotations</h2>
            
            {savedQuotes.length > 0 ? (
                <div className="space-y-3">
                    {[...savedQuotes].sort((a, b) => b.timestamp - a.timestamp).map((quote) => (
                        <div key={quote.id} className="bg-gray-700 p-4 rounded-lg border border-gray-600 hover:border-brand-secondary/50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2 py-0.5 bg-brand-secondary text-brand-primary text-xs font-bold rounded">
                                            {quote.name}
                                        </span>
                                    </div>
                                    {quote.customerName && (
                                        <p className="text-sm text-gray-300">
                                            Customer: <span className="font-medium">{quote.customerName}</span>
                                        </p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(quote.timestamp).toLocaleDateString('en-GB')} {new Date(quote.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 ml-2">
                                    <button
                                        onClick={() => onLoadQuote(quote.id)}
                                        className="px-3 py-1 text-sm bg-brand-secondary text-brand-primary font-semibold rounded hover:bg-opacity-90 transition-colors"
                                        title="Load quotation"
                                    >
                                        Load
                                    </button>
                                    <button
                                        onClick={() => onExportPDF(quote.id)}
                                        className="px-3 py-1 text-sm bg-gray-600 text-white font-medium rounded hover:bg-gray-500 transition-colors"
                                        title="Download PDF"
                                    >
                                        📄 PDF
                                    </button>
                                    <button
                                        onClick={() => onPrintPDF(quote.id)}
                                        className="px-3 py-1 text-sm bg-gray-600 text-white font-medium rounded hover:bg-gray-500 transition-colors"
                                        title="Print quotation"
                                    >
                                        🖨️ Print
                                    </button>
                                    <button
                                        onClick={() => onDeleteQuote(quote.id)}
                                        className="p-2 rounded bg-gray-600 text-gray-300 hover:bg-red-500/80 hover:text-white transition-colors"
                                        title="Delete quotation"
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            {(quote.customerPhone || quote.customerEmail || quote.customerAddress) && (
                                <div className="mt-2 pt-2 border-t border-gray-600 text-xs text-gray-400 space-y-1">
                                    {quote.customerPhone && (
                                        <p>Phone: <span className="text-gray-300">{quote.customerPhone}</span></p>
                                    )}
                                    {quote.customerEmail && (
                                        <p>Email: <span className="text-gray-300">{quote.customerEmail}</span></p>
                                    )}
                                    {quote.customerAddress && (
                                        <p>Address: <span className="text-gray-300">{quote.customerAddress}</span></p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-gray-700/50 p-8 rounded-lg border border-gray-600 text-center">
                    <p className="text-gray-400">No saved quotations yet.</p>
                    <p className="text-gray-500 text-sm mt-2">Create and save a quotation from the main page.</p>
                </div>
            )}
        </div>
    );
};
