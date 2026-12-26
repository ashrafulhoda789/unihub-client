import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    isDanger = false,
}) => {
    if (!isOpen) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md space-y-5 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
            >
                

                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-5 rounded-lg border border-transparent p-1.5 text-[#6B7280] transition-colors hover:border-[#E2E6EC] hover:bg-[#FAF8F5] hover:text-[#111827]"
                >
                    <X className="h-5 w-5" />
                </button>

                {/* Header / Icon */}
                <div className="flex items-start gap-4 pt-1 pr-6">
                    <div
                        className={`shrink-0 rounded-xl border p-3 ${
                            isDanger
                                ? 'border-[#E2E6EC] bg-[#FEF2F2] text-[#991B1B]'
                                : 'border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]'
                        }`}
                    >
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold tracking-tight text-[#111827]">
                            {title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                            {message}
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4]"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors ${
                            isDanger
                                ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                                : 'bg-[#B45309] hover:bg-[#92400E]'
                        }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;