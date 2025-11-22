
import React from 'react';
import { Modal } from '../ui/Modal';
import { TrashIcon } from '../Icons';
import { SavedQuoteMeta } from '../../types';

interface LoadQuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    savedQuotes: SavedQuoteMeta[];
    onLoad: (id: string) => void;
    onDelete: (id: string) => void;
}

export const LoadQuoteModal: React.FC<LoadQuoteModalProps> = ({ isOpen, onClose, savedQuotes, onLoad, onDelete }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Manage Saved Quotations">
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {savedQuotes.length > 0 ? (
                    [...savedQuotes].sort((a,b) => b.timestamp - a.timestamp).map(quote => (
                        <div key={quote.id} className="bg-gray-700 p-3 rounded-md border border-gray-600 hover:border-brand-secondary/50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2 py-0.5 bg-brand-secondary text-brand-primary text-xs font-bold rounded">
                                            {quote.name}
                                        </span>
                                    </div>
                                    {quote.customerName && (
                                        <p className="text-sm text-gray-300">Customer: <span className="font-medium">{quote.customerName}</span></p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">{new Date(quote.timestamp).toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-2 ml-2">
                                   <button onClick={() => onLoad(quote.id)} className="p-2 text-sm rounded-md bg-brand-secondary text-brand-primary font-semibold hover:bg-opacity-90 transition-colors whitespace-nowrap">Load</button>
                                   <button onClick={() => onDelete(quote.id)} className="p-2 rounded-full bg-gray-600 text-gray-300 hover:bg-red-500/80 hover:text-white transition-colors">
                                       <TrashIcon className="w-5 h-5"/>
                                   </button>
                                </div>
                            </div>
                            {(quote.customerPhone || quote.customerEmail || quote.customerAddress) && (
                                <div className="mt-2 pt-2 border-t border-gray-600 text-xs text-gray-400 space-y-1">
                                    {quote.customerPhone && <p>Phone: <span className="text-gray-300">{quote.customerPhone}</span></p>}
                                    {quote.customerEmail && <p>Email: <span className="text-gray-300">{quote.customerEmail}</span></p>}
                                    {quote.customerAddress && <p>Address: <span className="text-gray-300">{quote.customerAddress}</span></p>}
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <p className="text-gray-400 text-center py-8">No saved quotations found.</p>
                )}
            </div>
        </Modal>
    );
};
