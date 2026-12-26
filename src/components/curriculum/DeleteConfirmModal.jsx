import { DangerIcon } from "@heroui/react";
import { AlertCircle } from "lucide-react";
import { CgDanger } from "react-icons/cg";
import { IoIosWarning } from "react-icons/io";

export default function DeleteConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    isDeleting = false,
}) {
    if (!isOpen) return null;

    const handleBackdropClick = () => {
        if (isDeleting) return;
        onClose?.();
    };

    return (
        <div
            onClick={handleBackdropClick}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
            >
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 "
                />

                <div className="flex items-center space-x-3 pt-1">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#991B1B]/30 bg-[#FEF2F2] text-lg font-bold text-[#991B1B]">
                        <IoIosWarning />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold tracking-tight text-[#111827]">
                            Delete Confirmation
                        </h3>
                        <p className="text-xs text-[#4B5563]">
                            Are you sure you want to delete this resource?
                        </p>
                    </div>
                </div>

                <div className="rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3 text-sm text-[#374151]">
                    <span className="font-semibold text-[#92400E]">Target:</span>{' '}
                    <span className="break-words font-medium text-[#111827]">
                        {title || 'Selected Resource'}
                    </span>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isDeleting}
                        className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="flex items-center gap-2 rounded-xl bg-[#991B1B] px-5 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-50"
                    >
                        {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                    </button>
                </div>
            </div>
        </div>
    );
}