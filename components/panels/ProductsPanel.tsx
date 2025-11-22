import React, { useState, useEffect } from 'react';
import { getCurrentPricing } from '../../types';
import { FabricModal, FabricItem } from '../modals/FabricModal';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { PencilIcon, TrashIcon, PlusCircleIcon, CurtainsIcon, BlindsIcon, PackageIcon, SettingsIcon } from '../Icons';

const STORAGE_KEY = 'curtainQuoteManager_customFabrics_v1';
const DISABLED_SYSTEM_PRODUCTS_KEY = 'curtainQuoteManager_disabledSystemProducts_v1';

export const ProductsPanel: React.FC = () => {
    const [PRICING, setPRICING] = useState(() => getCurrentPricing());
    const [customFabrics, setCustomFabrics] = useState<FabricItem[]>([]);
    const [disabledSystemProducts, setDisabledSystemProducts] = useState<Set<string>>(new Set());
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingFabric, setEditingFabric] = useState<FabricItem | null>(null);
    const [deletingFabric, setDeletingFabric] = useState<FabricItem | null>(null);
    const [modalCategory, setModalCategory] = useState<'curtain' | 'blind'>('curtain');
    const [categoryFilter, setCategoryFilter] = useState<'All' | 'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds'>('All');

    // Load custom fabrics from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setCustomFabrics(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to load custom fabrics', e);
            }
        }

        // Load disabled system products
        const disabledRaw = localStorage.getItem(DISABLED_SYSTEM_PRODUCTS_KEY);
        if (disabledRaw) {
            try {
                const disabled = JSON.parse(disabledRaw);
                setDisabledSystemProducts(new Set(disabled));
            } catch (e) {
                console.error('Failed to load disabled system products', e);
            }
        }

        // Listen for pricing updates
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'curtainQuoteManager_pricingSettings_v1') {
                setPRICING(getCurrentPricing());
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        // Also listen for custom event for same-window updates
        const handlePricingUpdate = () => {
            setPRICING(getCurrentPricing());
        };
        window.addEventListener('pricingUpdated', handlePricingUpdate);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('pricingUpdated', handlePricingUpdate);
        };
    }, []);

    // Save custom fabrics to localStorage
    const saveToStorage = (fabrics: FabricItem[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fabrics));
        setCustomFabrics(fabrics);
    };

    const handleAddFabric = (fabric: FabricItem) => {
        saveToStorage([...customFabrics, fabric]);
    };

    const handleEditFabric = (fabric: FabricItem) => {
        const updated = customFabrics.map(f => f.id === fabric.id ? fabric : f);
        saveToStorage(updated);
        setEditingFabric(null);
    };

    const handleDeleteFabric = () => {
        if (deletingFabric) {
            const filtered = customFabrics.filter(f => f.id !== deletingFabric.id);
            saveToStorage(filtered);
            setDeletingFabric(null);
        }
    };

    // System product management
    const disableSystemProduct = (productKey: string) => {
        const newDisabled = new Set(disabledSystemProducts);
        newDisabled.add(productKey);
        setDisabledSystemProducts(newDisabled);
        localStorage.setItem(DISABLED_SYSTEM_PRODUCTS_KEY, JSON.stringify([...newDisabled]));
    };

    const restoreSystemProduct = (productKey: string) => {
        const newDisabled = new Set(disabledSystemProducts);
        newDisabled.delete(productKey);
        setDisabledSystemProducts(newDisabled);
        localStorage.setItem(DISABLED_SYSTEM_PRODUCTS_KEY, JSON.stringify([...newDisabled]));
    };

    const openAddModal = (category: 'curtain' | 'blind') => {
        setModalCategory(category);
        setEditingFabric(null);
        setIsAddModalOpen(true);
    };

    const openEditModal = (fabric: FabricItem) => {
        setModalCategory(fabric.category);
        setEditingFabric(fabric);
        setIsAddModalOpen(true);
    };

    // Get all available categories from system and custom products
    const availableCategories = React.useMemo(() => {
        const categories = new Set<'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds'>();
        
        // Add categories from system curtain fabrics
        Object.keys(PRICING.CURTAINS.FABRIC).forEach(name => {
            const productCat = name === 'Sheer' ? 'Sheer' : 'Fabric';
            categories.add(productCat as any);
        });
        
        // Add categories from system blind products
        if (Object.keys(PRICING.BLINDS.TYPE).length > 0) {
            categories.add('Blinds');
        }
        
        // Add categories from system accessories
        categories.add('Accessories');
        
        // Add categories from custom products
        customFabrics.forEach(f => {
            categories.add(f.productCategory);
        });
        
        return Array.from(categories).sort();
    }, [customFabrics]);
    
    const curtainFabrics = customFabrics.filter(f => 
        f.category === 'curtain' && 
        ['Fabric', 'Sheer', 'Lining'].includes(f.productCategory) &&
        (categoryFilter === 'All' || f.productCategory === categoryFilter)
    );
    const blindFabrics = customFabrics.filter(f => 
        f.category === 'blind' && 
        f.productCategory === 'Blinds' &&
        (categoryFilter === 'All' || f.productCategory === categoryFilter)
    );
    
    const motorProducts = customFabrics.filter(f => 
        f.productCategory === 'Motors' &&
        (categoryFilter === 'All' || f.productCategory === categoryFilter)
    );
    
    const systemCurtainFabrics = Object.entries(PRICING.CURTAINS.FABRIC).filter(([name]) => {
        const productCat = name === 'Sheer' ? 'Sheer' : 'Fabric';
        return categoryFilter === 'All' || productCat === categoryFilter;
    }).filter(([name]) => !disabledSystemProducts.has(`curtain_fabric_${name}`));
    
    const systemBlindProducts = Object.entries(PRICING.BLINDS.TYPE).filter(() => {
        return categoryFilter === 'All' || categoryFilter === 'Blinds';
    }).filter(([name]) => !disabledSystemProducts.has(`blind_${name}`));

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-lg p-6 border border-gray-600 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-1">Product Catalog</h2>
                        <p className="text-sm text-gray-400">Manage fabrics, accessories, blinds, and motors</p>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-brand-secondary">{customFabrics.length}</div>
                        <div className="text-xs text-gray-400">Custom Products</div>
                    </div>
                </div>
                
                {/* Category Filter */}
                {availableCategories.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap bg-gray-800/50 rounded-lg p-3">
                        <span className="text-sm font-semibold text-gray-300 mr-2">Filter:</span>
                        <button
                            onClick={() => setCategoryFilter('All')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                                categoryFilter === 'All'
                                    ? 'bg-brand-secondary text-brand-primary shadow-md'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        >
                            All Products
                        </button>
                        {availableCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategoryFilter(cat)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                                    categoryFilter === cat
                                        ? 'bg-brand-secondary text-brand-primary shadow-md'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            
            {/* Curtains Section */}
            {(categoryFilter === 'All' || categoryFilter === 'Fabric' || categoryFilter === 'Sheer' || categoryFilter === 'Lining') && (
            <div className="bg-gradient-to-br from-gray-800 to-gray-700/80 rounded-xl p-6 border border-gray-600 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-secondary/20 rounded-lg flex items-center justify-center">
                            <CurtainsIcon className="w-6 h-6 text-brand-secondary" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Curtain Fabrics & Lining</h3>
                            <p className="text-xs text-gray-400">Sheer, fabric materials, and lining</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openAddModal('curtain')}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-brand-primary rounded-lg hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Fabric
                    </button>
                </div>
                
                <div className="space-y-4">
                    {/* System Curtain Fabrics */}
                    <div>
                        <p className="text-gray-300 font-medium mb-2 text-sm">Fabrics (per running meter):</p>
                        <div className="space-y-2">
                            {systemCurtainFabrics.map(([name, data]) => {
                                const fabricWidth = name === 'Sheer' ? 280 : 140;
                                const productCat = name === 'Sheer' ? 'Sheer' : 'Fabric';
                                const fabricData = data as { price: number; tier: number };
                                return (
                                    <div key={name} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <p className="text-gray-300 font-medium">{name}</p>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                                    <span>Width: {fabricWidth}cm</span>
                                                    <span>•</span>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded">{productCat}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-brand-secondary font-semibold">{fabricData.price.toFixed(3)} BHD/mtr</p>
                                                <div className="flex items-center gap-1 mt-2">
                                                    <button
                                                        onClick={() => openEditModal({
                                                            id: `system_${name}`,
                                                            name: name,
                                                            code: name.substring(0, 3).toUpperCase(),
                                                            fabricWidth: fabricWidth,
                                                            actualPrice: fabricData.price,
                                                            discountedPrice: fabricData.price,
                                                            productCategory: productCat as 'Fabric' | 'Sheer' | 'Lining' | 'Accessories' | 'Motors' | 'Blinds',
                                                            unit: 'mtr',
                                                            category: 'curtain'
                                                        })}
                                                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (confirm(`Hide system product "${name}"? This will remove it from the product list but you can restore it later.`)) {
                                                                disableSystemProduct(`curtain_fabric_${name}`);
                                                            }
                                                        }}
                                                        className="p-1.5 bg-red-700 hover:bg-red-600 rounded transition-colors"
                                                        title="Hide Product"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* System Lining */}
                    <div>
                        <p className="text-gray-300 font-medium mb-2 text-sm">Lining:</p>
                        <div className="space-y-2">
                            <div className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <p className="text-gray-200 font-semibold text-base">Lining</p>
                                            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded text-xs font-medium">Lining</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-brand-secondary font-bold text-lg">{PRICING.CURTAINS.LINING_PER_METER.toFixed(3)} <span className="text-sm">BHD/mtr</span></p>
                                        <div className="flex items-center gap-1 mt-2">
                                            <button
                                                onClick={() => openEditModal({
                                                    id: 'system_Lining',
                                                    name: 'Lining',
                                                    code: 'LNG',
                                                    fabricWidth: 0,
                                                    actualPrice: PRICING.CURTAINS.LINING_PER_METER,
                                                    discountedPrice: PRICING.CURTAINS.LINING_PER_METER,
                                                    productCategory: 'Lining',
                                                    unit: 'mtr',
                                                    category: 'curtain'
                                                })}
                                                className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                title="Edit"
                                            >
                                                <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (confirm('Hide system product "Lining"? This will remove it from the product list but you can restore it later.')) {
                                                        disableSystemProduct('curtain_lining');
                                                    }
                                                }}
                                                className="p-1.5 bg-red-700 hover:bg-red-600 rounded transition-colors"
                                                title="Hide Product"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Custom Fabrics and Lining */}
                    {curtainFabrics.length > 0 && (
                        <div>
                            <p className="text-gray-300 font-medium mb-2 text-sm">Custom Fabrics:</p>
                            <div className="space-y-2">
                                {curtainFabrics.map((fabric) => (
                                    <div key={fabric.id} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-gray-300 font-medium">{fabric.name}</p>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.code}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                                    <span>Width: {fabric.fabricWidth}cm</span>
                                                    <span>•</span>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded">{fabric.productCategory}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-2">
                                                    {fabric.discountedPrice < fabric.actualPrice ? (
                                                        <div className="text-right">
                                                            <p className="text-gray-500 line-through text-xs">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                            <p className="text-brand-secondary font-semibold">{fabric.discountedPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-brand-secondary font-semibold">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 mt-2">
                                                    <button
                                                        onClick={() => openEditModal(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingFabric(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-red-600 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}


                </div>
            </div>
            )}

            {/* Accessories Section */}
            {(categoryFilter === 'All' || categoryFilter === 'Accessories') && (
            <div className="bg-gradient-to-br from-gray-800 to-gray-700/80 rounded-xl p-6 border border-gray-600 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                            <PackageIcon className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Accessories</h3>
                            <p className="text-xs text-gray-400">Lining, tracks, and hardware</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openAddModal('curtain')}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-brand-primary rounded-lg hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Accessory
                    </button>
                </div>
                
                <div className="space-y-4">
                    {/* System Accessories */}
                    <div>
                        <p className="text-gray-300 font-medium mb-2 text-sm">System Accessories:</p>
                        <div className="space-y-2">
                            {Object.entries(PRICING.CURTAINS.ACCESSORIES).filter(([name]) => !disabledSystemProducts.has(`curtain_accessory_${name}`)).map(([name, price]) => {
                                const priceNum = price as number;
                                return (
                                <div key={name} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <p className="text-gray-300 font-medium">{name.replace(/_/g, ' ').replace(/PER METER|FEE|PER PANEL/g, '').trim()}</p>
                                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                                <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded">Accessories</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-brand-secondary font-semibold">{priceNum.toFixed(3)} BHD/{name.includes('PER_METER') ? 'mtr' : 'pcs'}</p>
                                            <div className="flex items-center gap-1 mt-2">
                                                <button
                                                    onClick={() => openEditModal({
                                                        id: `system_${name}`,
                                                        name: name.replace(/_/g, ' ').replace(/PER METER|FEE|PER PANEL/g, '').trim(),
                                                        code: name.substring(0, 3).toUpperCase(),
                                                        fabricWidth: 0,
                                                        actualPrice: priceNum,
                                                        discountedPrice: priceNum,
                                                        productCategory: 'Accessories',
                                                        unit: name.includes('PER_METER') ? 'mtr' : 'pcs',
                                                        category: 'curtain'
                                                    })}
                                                    className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                    title="Edit"
                                                >
                                                    <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const displayName = name.replace(/_/g, ' ').replace(/PER METER|FEE|PER PANEL/g, '').trim();
                                                        if (confirm(`Hide system product "${displayName}"? This will remove it from the product list but you can restore it later.`)) {
                                                            disableSystemProduct(`curtain_accessory_${name}`);
                                                        }
                                                    }}
                                                    className="p-1.5 bg-red-700 hover:bg-red-600 rounded transition-colors"
                                                    title="Hide Product"
                                                >
                                                    <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                            })}
                        </div>
                    </div>

                    {/* Custom Accessories */}
                    {customFabrics.filter(f => f.productCategory === 'Accessories').length > 0 && (
                        <div>
                            <p className="text-gray-300 font-medium mb-2 text-sm">Custom Accessories:</p>
                            <div className="space-y-2">
                                {customFabrics.filter(f => f.productCategory === 'Accessories').map((fabric) => (
                                    <div key={fabric.id} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-gray-300 font-medium">{fabric.name}</p>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.code}
                                                    </span>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.productCategory}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-2">
                                                    {fabric.discountedPrice < fabric.actualPrice ? (
                                                        <div className="text-right">
                                                            <p className="text-gray-500 line-through text-xs">{fabric.actualPrice.toFixed(3)} BHD</p>
                                                            <p className="text-brand-secondary font-semibold">{fabric.discountedPrice.toFixed(3)} BHD</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-brand-secondary font-semibold">{fabric.actualPrice.toFixed(3)} BHD</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 mt-2">
                                                    <button
                                                        onClick={() => openEditModal(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingFabric(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-red-600 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            )}

            {/* Blinds Section */}
            {(categoryFilter === 'All' || categoryFilter === 'Blinds') && (
            <div className="bg-gradient-to-br from-gray-800 to-gray-700/80 rounded-xl p-6 border border-gray-600 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                            <BlindsIcon className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Blind Products</h3>
                            <p className="text-xs text-gray-400">Roller, venetian, and roman blinds</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openAddModal('blind')}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-brand-primary rounded-lg hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Product
                    </button>
                </div>
                
                <div className="space-y-4">
                    {/* All Blind Products - System Defaults + Custom */}
                    <div>
                        <p className="text-gray-300 font-medium mb-2 text-sm">Blind Products (per square meter):</p>
                        <div className="space-y-2">
                            {systemBlindProducts.map(([name, price]) => {
                                const priceNum = price as number;
                                return (
                                <div key={name} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <p className="text-gray-300 font-medium">{name}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-brand-secondary font-semibold">{priceNum.toFixed(3)} BHD/sqm</p>
                                            <div className="flex items-center gap-1 mt-2">
                                                <button
                                                    onClick={() => openEditModal({
                                                        id: `system_${name}`,
                                                        name: name,
                                                        code: name.substring(0, 3).toUpperCase(),
                                                        fabricWidth: 0,
                                                        actualPrice: priceNum,
                                                        discountedPrice: priceNum,
                                                        productCategory: 'Fabric',
                                                        unit: 'sqm',
                                                        category: 'blind'
                                                    })}
                                                    className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                    title="Edit"
                                                >
                                                    <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (confirm(`Hide system product "${name}"? This will remove it from the product list but you can restore it later.`)) {
                                                            disableSystemProduct(`blind_${name}`);
                                                        }
                                                    }}
                                                    className="p-1.5 bg-red-700 hover:bg-red-600 rounded transition-colors"
                                                    title="Hide Product"
                                                >
                                                    <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                            })}
                        </div>
                    </div>

                    {/* Custom Blind Products */}
                    {blindFabrics.length > 0 && (
                        <div>
                            <p className="text-gray-300 font-medium mb-2 text-sm">Custom Products:</p>
                            <div className="space-y-2">
                                {blindFabrics.map((fabric) => (
                                    <div key={fabric.id} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-gray-300 font-medium">{fabric.name}</p>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.code}
                                                    </span>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.productCategory}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-2">
                                                    {fabric.discountedPrice < fabric.actualPrice ? (
                                                        <div className="text-right">
                                                            <p className="text-gray-500 line-through text-xs">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                            <p className="text-brand-secondary font-semibold">{fabric.discountedPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-brand-secondary font-semibold">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 mt-2">
                                                    <button
                                                        onClick={() => openEditModal(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingFabric(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-red-600 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}


                </div>
            </div>
            )}

            {/* Motors Section */}
            {(categoryFilter === 'All' || categoryFilter === 'Motors') && (
            <div className="bg-gradient-to-br from-gray-800 to-gray-700/80 rounded-xl p-6 border border-gray-600 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                            <SettingsIcon className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Motors & Automation</h3>
                            <p className="text-xs text-gray-400">Motorized systems and controls</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openAddModal('blind')}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-brand-primary rounded-lg hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Motor
                    </button>
                </div>
                
                <div className="space-y-4">
                    {motorProducts.length > 0 ? (
                        <div>
                            <p className="text-gray-300 font-medium mb-2 text-sm">Motors & Automation Products:</p>
                            <div className="space-y-2">
                                {motorProducts.map((fabric) => (
                                    <div key={fabric.id} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-600 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-gray-300 font-medium">{fabric.name}</p>
                                                    <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded">
                                                        {fabric.code}
                                                    </span>
                                                    <span className="px-2 py-0.5 bg-purple-900/30 text-purple-400 text-xs rounded">
                                                        {fabric.productCategory}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-2">
                                                    {fabric.discountedPrice < fabric.actualPrice ? (
                                                        <div className="text-right">
                                                            <p className="text-gray-500 line-through text-xs">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                            <p className="text-brand-secondary font-semibold">{fabric.discountedPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-brand-secondary font-semibold">{fabric.actualPrice.toFixed(3)} BHD/{fabric.unit}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 mt-2">
                                                    <button
                                                        onClick={() => openEditModal(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingFabric(fabric)}
                                                        className="p-1.5 bg-gray-700 hover:bg-red-600 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5 text-gray-300" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-400">
                            <p>No motors added yet. Click "Add Motor" to create your first motor product.</p>
                        </div>
                    )}
                </div>
            </div>
            )}

            {/* Modals */}
            <FabricModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditingFabric(null);
                }}
                onSave={editingFabric ? handleEditFabric : handleAddFabric}
                editingFabric={editingFabric}
                category={modalCategory}
            />

            <DeleteConfirmModal
                isOpen={!!deletingFabric}
                onClose={() => setDeletingFabric(null)}
                onConfirm={handleDeleteFabric}
                itemName={deletingFabric?.name || ''}
            />
        </div>
    );
};
