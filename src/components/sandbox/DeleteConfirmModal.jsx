"use client";

import { AlertTriangle, X } from "lucide-react";

export default function DeleteConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    fileName,
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 px-4">
            <div className="relative w-full max-w-sm space-y-4 overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-5 text-[#111827]">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 "
                />

                <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-3 pt-1">
                    <div className="flex items-center gap-2 text-[#991B1B]">
                        <AlertTriangle className="h-5 w-5" />
                        <h3 className="text-sm font-bold text-[#111827]">
                            Delete File
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-1 text-[#4B5563] transition-colors hover:bg-[#F5F7FA] hover:text-[#111827]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <p className="rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-3 text-xs leading-relaxed text-[#374151]">
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-[#991B1B]">
                        {fileName}
                    </span>
                    ? This action cannot be undone.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4]"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded-lg bg-[#991B1B] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D]"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}