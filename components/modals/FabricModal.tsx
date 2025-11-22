import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';

export interface FabricItem {
    id: string;
    name: string;
    code: string;
    fabricWidth: number;
    actualPrice: number;
    discountedPrice: number;
    productCategory: 'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds';
    unit: 'mtr' | 'pcs' | 'sqm';
    category: 'curtain' | 'blind';
}

interface FabricModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (fabric: FabricItem) => void;
    editingFabric?: FabricItem | null;
    category: 'curtain' | 'blind';
}

export const FabricModal: React.FC<FabricModalProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    editingFabric,
    category 
}) => {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [fabricWidth, setFabricWidth] = useState(140);
    const [actualPrice, setActualPrice] = useState(0);
    const [discountedPrice, setDiscountedPrice] = useState(0);
    const [productCategory, setProductCategory] = useState<'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds'>('Fabric');
    const [unit, setUnit] = useState<'mtr' | 'pcs' | 'sqm'>('mtr');

    // Auto-generate product code
    const generateProductCode = () => {
        const prefix = productCategory === 'Sheer' ? 'SHR' :
                      productCategory === 'Fabric' ? 'FAB' :
                      productCategory === 'Lining' ? 'LIN' :
                      productCategory === 'Accessories' ? 'ACC' :
                      productCategory === 'Motors' ? 'MTR' :
                      'BLD';
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.random().toString(36).substr(2, 3).toUpperCase();
        return `${prefix}-${timestamp}${random}`;
    };

    useEffect(() => {
        if (isOpen && editingFabric) {
            setName(editingFabric.name);
            setCode(editingFabric.code);
            setFabricWidth(editingFabric.fabricWidth);
            setActualPrice(editingFabric.actualPrice);
            setDiscountedPrice(editingFabric.discountedPrice);
            setProductCategory(editingFabric.productCategory);
            setUnit(editingFabric.unit);
        } else if (isOpen) {
            // Reset to defaults when adding new
            const defaultCategory: 'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds' = 
                category === 'blind' ? 'Blinds' : 'Fabric';
            setName('');
            setFabricWidth(category === 'curtain' ? 140 : 0);
            setActualPrice(0);
            setDiscountedPrice(0);
            setProductCategory(defaultCategory);
            setUnit(category === 'blind' ? 'sqm' : 'mtr');
            
            // Generate code based on default category
            const prefix = defaultCategory === 'Blinds' ? 'BLD' : 'FAB';
            const timestamp = Date.now().toString().slice(-6);
            const random = Math.random().toString(36).substr(2, 3).toUpperCase();
            setCode(`${prefix}-${timestamp}${random}`);
        }
    }, [isOpen, editingFabric, category]);

    const handleSave = () => {
        if (!name.trim() || !code.trim() || actualPrice <= 0) return;

        const fabric: FabricItem = {
            id: editingFabric?.id || `fabric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: name.trim(),
            code: code.trim(),
            fabricWidth,
            actualPrice,
            discountedPrice: discountedPrice || actualPrice,
            productCategory,
            unit,
            category
        };

        onSave(fabric);
        onClose();
    };

    const isValid = name.trim() && code.trim() && actualPrice > 0 && discountedPrice >= 0;
    const discountPercent = actualPrice > 0 ? (((actualPrice - discountedPrice) / actualPrice) * 100).toFixed(1) : '0';

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={editingFabric ? 'Edit Fabric/Product' : 'Add New Fabric/Product'}
        >
            <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Product Name *
                    </label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="e.g., Premium Sheer, Blackout Fabric"
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Product Code * <span className="text-xs text-gray-400">(Auto-generated, editable)</span>
                    </label>
                    <input 
                        type="text" 
                        value={code}
                        onChange={e => setCode(e.target.value)}
                        placeholder="e.g., SHR-001, BLK-202"
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                    />
                    <p className="text-xs text-gray-400 mt-1">Unique identifier for this product</p>
                </div>

                {category === 'curtain' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">
                            Fabric Width (cm)
                        </label>
                        <input 
                            type="number" 
                            value={fabricWidth}
                            onChange={e => setFabricWidth(Number(e.target.value))}
                            min="0"
                            step="10"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                        <p className="text-xs text-gray-400 mt-1">Standard: Sheer 280cm, Others 140cm</p>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">
                            Actual Price (BHD) *
                        </label>
                        <input 
                            type="number" 
                            value={actualPrice}
                            onChange={e => setActualPrice(Number(e.target.value))}
                            min="0"
                            step="0.001"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">
                            Discounted Price (BHD)
                        </label>
                        <input 
                            type="number" 
                            value={discountedPrice}
                            onChange={e => setDiscountedPrice(Number(e.target.value))}
                            min="0"
                            step="0.001"
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                        />
                    </div>
                </div>

                {discountedPrice > 0 && discountedPrice < actualPrice && (
                    <div className="bg-green-900/20 border border-green-700 rounded-md p-2">
                        <p className="text-sm text-green-400">
                            Discount: {discountPercent}% off
                        </p>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Category
                    </label>
                    <select 
                        value={productCategory}
                        onChange={e => {
                            const newCategory = e.target.value as 'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds';
                            setProductCategory(newCategory);
                            // Regenerate code when category changes for new products
                            if (!editingFabric) {
                                const prefix = newCategory === 'Sheer' ? 'SHR' :
                                              newCategory === 'Fabric' ? 'FAB' :
                                              newCategory === 'Lining' ? 'LIN' :
                                              newCategory === 'Accessories' ? 'ACC' :
                                              newCategory === 'Motors' ? 'MTR' :
                                              'BLD';
                                const timestamp = Date.now().toString().slice(-6);
                                const random = Math.random().toString(36).substr(2, 3).toUpperCase();
                                setCode(`${prefix}-${timestamp}${random}`);
                            }
                        }}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                    >
                        <option value="Fabric">Fabric</option>
                        <option value="Sheer">Sheer</option>
                        <option value="Lining">Lining</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Motors">Motors</option>
                        <option value="Blinds">Blinds</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Unit
                    </label>
                    <select 
                        value={unit}
                        onChange={e => setUnit(e.target.value as 'mtr' | 'pcs' | 'sqm')}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200"
                    >
                        <option value="mtr">Meter (mtr)</option>
                        <option value="pcs">Pieces (pcs)</option>
                        <option value="sqm">Square Meter (sqm)</option>
                    </select>
                    <p className="text-xs text-gray-400 mt-1">Unit of measurement for pricing</p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button 
                        onClick={onClose} 
                        className="py-2 px-4 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave} 
                        disabled={!isValid}
                        className="py-2 px-4 rounded-md bg-brand-secondary text-brand-primary font-semibold hover:bg-opacity-90 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        {editingFabric ? 'Update' : 'Add'} Product
                    </button>
                </div>
            </div>
        </Modal>
    );
};
