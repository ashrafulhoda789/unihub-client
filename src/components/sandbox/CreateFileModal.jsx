"use client";

import { FilePlus, X } from "lucide-react";

export default function CreateFileModal({
    isOpen,
    onClose,
    fileName,
    setFileName,
    onConfirm,
    error,
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 px-4">
            <div className="relative w-full max-w-md space-y-4 overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-5 text-[#111827]">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 "
                />

                <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-3 pt-1">
                    <div className="flex items-center gap-2 text-[#111827]">
                        <FilePlus className="h-5 w-5 text-[#B45309]" />
                        <h3 className="text-sm font-bold text-[#111827]">
                            Create New File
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

                <form onSubmit={onConfirm} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                            File Name (with extension)
                        </label>
                        <input
                            type="text"
                            autoFocus
                            placeholder="e.g., main.cpp, script.py, Main.java"
                            value={fileName}
                            onChange={(e) => setFileName(e.target.value)}
                            className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                        {error && (
                            <p className="mt-1.5 rounded-md border border-[#E2E6EC] bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-medium text-[#991B1B]">
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-[#B45309] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                        >
                            Create File
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}