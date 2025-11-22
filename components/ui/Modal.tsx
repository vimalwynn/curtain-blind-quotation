
import React from 'react';

export const Modal: React.FC<{isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode}> = ({isOpen, onClose, title, children}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center" aria-modal="true" role="dialog">
            <div className="fixed inset-0" onClick={onClose}></div>
            <div className="relative bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700 w-full max-w-md mx-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">&times;</button>
                </div>
                {children}
            </div>
        </div>
    )
}
