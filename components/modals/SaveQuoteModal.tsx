
import React, { useState } from 'react';
import { Modal } from '../ui/Modal';

interface SaveQuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string, customerName: string, customerPhone: string, customerEmail: string, customerAddress: string) => void;
}

export const SaveQuoteModal: React.FC<SaveQuoteModalProps> = ({ isOpen, onClose, onSave }) => {
    // Generate professional quotation number with format: QT-YYYY-NNNN
    const getDefaultQuoteName = () => {
        const savedQuotes = localStorage.getItem('curtainQuoteManager_v2');
        const currentYear = new Date().getFullYear();
        let nextNumber = 1;
        
        if (savedQuotes) {
            const quotes = JSON.parse(savedQuotes);
            // Find the highest quotation number for the current year
            quotes.forEach((quote: any) => {
                const match = quote.name.match(/^QT-(\d{4})-(\d{4})/);
                if (match) {
                    const year = parseInt(match[1]);
                    const num = parseInt(match[2]);
                    // Only consider quotes from the current year
                    if (year === currentYear && num >= nextNumber) {
                        nextNumber = num + 1;
                    }
                }
            });
        }
        
        // Format: QT-2025-0001
        return `QT-${currentYear}-${nextNumber.toString().padStart(4, '0')}`;
    };

    const [quoteName, setQuoteName] = useState(getDefaultQuoteName());
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');

    // Update default name when modal opens
    React.useEffect(() => {
        if (isOpen) {
            setQuoteName(getDefaultQuoteName());
        }
    }, [isOpen]);

    const handleSave = () => {
        if (quoteName.trim()) {
            onSave(quoteName, customerName, customerPhone, customerEmail, customerAddress);
            setQuoteName(getDefaultQuoteName());
            setCustomerName('');
            setCustomerPhone('');
            setCustomerEmail('');
            setCustomerAddress('');
        }
    };
    
    const isValid = quoteName.trim();

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Save Quotation">
            <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Quotation Number</label>
                    <input 
                        type="text" 
                        value={quoteName}
                        onChange={e => setQuoteName(e.target.value)}
                        placeholder="e.g., QT-2025-0001"
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 font-mono"
                    />
                    <p className="text-xs text-gray-400 mt-1">Unique quotation number (auto-generated)</p>
                </div>

                <div className="border-t border-gray-700 pt-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3">Customer Details (Optional)</h3>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Customer Name</label>
                        <input 
                            type="text" 
                            value={customerName}
                            onChange={e => setCustomerName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                    </div>

                    <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
                        <input 
                            type="tel" 
                            value={customerPhone}
                            onChange={e => setCustomerPhone(e.target.value)}
                            placeholder="+973 1234 5678"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                    </div>

                    <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                        <input 
                            type="email" 
                            value={customerEmail}
                            onChange={e => setCustomerEmail(e.target.value)}
                            placeholder="john@example.com"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                    </div>

                    <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                        <textarea 
                            value={customerAddress}
                            onChange={e => setCustomerAddress(e.target.value)}
                            placeholder="123 Main Street, Manama, BH"
                            rows={2}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 resize-none"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button onClick={onClose} className="py-2 px-4 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors">Cancel</button>
                    <button onClick={handleSave} disabled={!isValid} className="py-2 px-4 rounded-md bg-brand-secondary text-brand-primary font-semibold hover:bg-opacity-90 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed">Save Quotation</button>
                </div>
            </div>
        </Modal>
    );
};

