
import React from 'react';
import { Modal } from '../ui/Modal';
import { SavedQuoteMeta } from '../../types';

interface DeleteConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    quoteToDelete: SavedQuoteMeta | null;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ isOpen, onClose, onConfirm, quoteToDelete }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Confirm Deletion">
            {quoteToDelete && (
                <div className="space-y-6">
                    <p className="text-gray-300">
                        Are you sure you want to permanently delete the quote <span className="font-semibold text-white">"{quoteToDelete.name}"</span>?
                        <br />
                        This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3 mt-4">
                        <button 
                            onClick={onClose} 
                            className="py-2 px-4 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={onConfirm} 
                            className="py-2 px-4 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors"
                        >
                            Delete Quote
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
};
