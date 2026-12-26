"use client";

import { AlertTriangle } from "lucide-react";

export default function DeletePitchModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    deleting,
}) {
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
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1"
                />

                <div className="flex items-center gap-3 pt-1">
                    <div className="rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-3 text-[#991B1B]">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-[#111827]">
                        Delete Pitch?
                    </h3>
                </div>

                <p className="text-sm leading-relaxed text-[#4B5563]">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-[#111827]">
                        {title || "this pitch"}
                    </span>
                    ? This action cannot be undone.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={deleting}
                        className="rounded-xl bg-[#991B1B] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-50"
                    >
                        {deleting ? "Deleting..." : "Yes, Delete Pitch"}
                    </button>
                </div>
            </div>
        </div>
    );
}