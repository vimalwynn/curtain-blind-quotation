import React from 'react';
import { MenuIcon, CloseIcon, HomeIcon, FileTextIcon, SettingsIcon, PackageIcon } from './Icons';

export type SidePanelTab = 'quotation' | 'dashboard' | 'quotations' | 'templates' | 'settings' | 'products';

interface SidePanelProps {
    isOpen: boolean;
    onToggle: () => void;
    activeTab: SidePanelTab;
    onTabChange: (tab: SidePanelTab) => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({ isOpen, onToggle, activeTab, onTabChange }) => {
    const menuItems = [
        { id: 'quotation', label: 'Quotation', icon: HomeIcon },
        { id: 'dashboard', label: 'Dashboard', icon: FileTextIcon },
        { id: 'quotations', label: 'Quotations', icon: FileTextIcon },
        { id: 'templates', label: 'Templates', icon: FileTextIcon },
        { id: 'settings', label: 'Settings', icon: SettingsIcon },
        { id: 'products', label: 'Products', icon: PackageIcon },
    ] as const;

    return (
        <>
            {/* Toggle Button */}
            <button
                onClick={onToggle}
                className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-brand-secondary text-brand-primary hover:bg-opacity-90 transition-colors md:hidden"
                aria-label="Toggle menu"
            >
                {isOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>

            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={onToggle}
                />
            )}

            {/* Side Panel */}
            <aside
                className={`fixed top-0 left-0 h-screen w-64 bg-gray-800 border-r border-gray-700 z-40 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Header */}
                <div className="p-6 border-b border-gray-700">
                    <h1 className="text-xl font-bold text-white">Menu</h1>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    onTabChange(item.id as SidePanelTab);
                                    // Close panel on mobile after selection
                                    if (window.innerWidth < 768) {
                                        onToggle();
                                    }
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                                    isActive
                                        ? 'bg-brand-secondary text-brand-primary'
                                        : 'text-gray-300 hover:bg-gray-700'
                                }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
};
