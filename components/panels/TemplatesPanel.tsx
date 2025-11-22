import React, { useState } from 'react';
import { PlusCircleIcon, PencilIcon, TrashIcon } from '../Icons';
import { getCurtainTemplate, getBlindTemplate, CurtainTemplate, BlindTemplate } from '../../types';

interface TemplateItem {
    id: string;
    name: string;
    type: 'curtain' | 'blind';
    config: any;
    description?: string;
}

const BUILT_IN_TEMPLATES: TemplateItem[] = [
    {
        id: 'wave-curtain',
        name: '🌊 Wave Curtain',
        type: 'curtain',
        config: getCurtainTemplate('wave-curtain'),
        description: 'Complete wave curtain setup with track, tape, and fixing'
    },
    {
        id: 'standard-curtain',
        name: '📏 Standard Curtain',
        type: 'curtain',
        config: getCurtainTemplate('standard-curtain'),
        description: 'Traditional pencil pleat curtain with lining'
    },
    {
        id: 'double-layer',
        name: '🎭 Double Layer',
        type: 'curtain',
        config: getCurtainTemplate('double-layer'),
        description: 'Main curtain with sheer layer and lining'
    },
    {
        id: 'sheer-only',
        name: '✨ Sheer Only',
        type: 'curtain',
        config: getCurtainTemplate('sheer-only'),
        description: 'Simple sheer curtain configuration'
    },
    {
        id: 'roller-standard',
        name: '🎚️ Roller Blind',
        type: 'blind',
        config: getBlindTemplate('roller-standard'),
        description: 'Standard roller blind setup'
    },
    {
        id: 'venetian-standard',
        name: '🎛️ Venetian Blind',
        type: 'blind',
        config: getBlindTemplate('venetian-standard'),
        description: 'Aluminum venetian with 25mm slats'
    },
    {
        id: 'vertical-standard',
        name: '📐 Vertical Blind',
        type: 'blind',
        config: getBlindTemplate('vertical-standard'),
        description: 'Fabric vertical blind'
    },
];

const STORAGE_KEY = 'curtainQuoteManager_customTemplates_v1';

export const TemplatesPanel: React.FC = () => {
    const [customTemplates, setCustomTemplates] = useState<TemplateItem[]>(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    });

    const saveCustomTemplates = (templates: TemplateItem[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
        setCustomTemplates(templates);
    };

    const handleDeleteTemplate = (id: string) => {
        const updated = customTemplates.filter(t => t.id !== id);
        saveCustomTemplates(updated);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-700/30 rounded-lg p-6">
                <h2 className="text-2xl font-bold text-white mb-2">Quick Templates</h2>
                <p className="text-gray-300">Manage pre-configured templates for faster quotations. Templates automatically set fabric, accessories, and add-ons.</p>
            </div>

            {/* Built-in Templates */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Built-in Templates</h3>
                    <span className="text-sm text-gray-400">{BUILT_IN_TEMPLATES.length} templates</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {BUILT_IN_TEMPLATES.filter(t => t.type === 'curtain').map(template => (
                        <div key={template.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-blue-600/50 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h4 className="text-white font-medium mb-1">{template.name}</h4>
                                    <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                                    <span className="inline-block px-2 py-1 bg-blue-900/30 text-blue-400 text-xs rounded">
                                        Curtain
                                    </span>
                                </div>
                                <div className="ml-3 text-gray-500">
                                    <span className="text-xs">Built-in</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {BUILT_IN_TEMPLATES.filter(t => t.type === 'blind').map(template => (
                        <div key={template.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-purple-600/50 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h4 className="text-white font-medium mb-1">{template.name}</h4>
                                    <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                                    <span className="inline-block px-2 py-1 bg-purple-900/30 text-purple-400 text-xs rounded">
                                        Blind
                                    </span>
                                </div>
                                <div className="ml-3 text-gray-500">
                                    <span className="text-xs">Built-in</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Custom Templates */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Custom Templates</h3>
                    <button
                        className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-brand-primary rounded-lg hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Create Template
                    </button>
                </div>

                {customTemplates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {customTemplates.map(template => (
                            <div key={template.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-brand-secondary/50 transition-colors">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h4 className="text-white font-medium mb-1">{template.name}</h4>
                                        {template.description && (
                                            <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                                        )}
                                        <span className={`inline-block px-2 py-1 ${template.type === 'curtain' ? 'bg-blue-900/30 text-blue-400' : 'bg-purple-900/30 text-purple-400'} text-xs rounded`}>
                                            {template.type === 'curtain' ? 'Curtain' : 'Blind'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 ml-3">
                                        <button
                                            className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                                            title="Edit"
                                        >
                                            <PencilIcon className="w-4 h-4 text-gray-300" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteTemplate(template.id)}
                                            className="p-2 bg-gray-700 hover:bg-red-600 rounded transition-colors"
                                            title="Delete"
                                        >
                                            <TrashIcon className="w-4 h-4 text-gray-300" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
                        <p className="text-gray-400 mb-4">No custom templates yet</p>
                        <p className="text-sm text-gray-500">Create custom templates to save your frequently used configurations</p>
                    </div>
                )}
            </div>

            {/* Info Section */}
            <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">💡 How Templates Work</h4>
                <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Templates auto-configure all settings when selected in the quotation calculator</li>
                    <li>• Built-in templates cannot be edited or deleted</li>
                    <li>• Create custom templates to save your frequently used configurations</li>
                    <li>• Templates include fabric type, header style, gathering, and all accessories</li>
                </ul>
            </div>
        </div>
    );
};
