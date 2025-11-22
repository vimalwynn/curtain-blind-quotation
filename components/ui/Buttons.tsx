

import React from 'react';

export const ProductButton: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void; }> = ({ icon, label, isActive, onClick }) => (
  <button onClick={onClick} className={`flex items-center justify-center p-4 rounded-lg border-2 transition-colors duration-200 ${isActive ? 'bg-brand-secondary/20 border-brand-secondary text-white' : 'bg-gray-700/50 border-gray-600 hover:border-gray-500 text-gray-300'}`}>
    {icon}
    <span className="font-semibold">{label}</span>
  </button>
);

// FIX: Update the type for the 'icon' prop to specify that it can accept a className.
// This resolves the TypeScript error when using React.cloneElement.
export const ActionButton: React.FC<{ icon: React.ReactElement<{ className?: string }>; onClick: () => void; disabled: boolean; 'aria-label': string; }> = ({ icon, onClick, disabled, ...props }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="p-2 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-brand-secondary"
        {...props}
    >
        {React.cloneElement(icon, { className: 'w-5 h-5' })}
    </button>
);
