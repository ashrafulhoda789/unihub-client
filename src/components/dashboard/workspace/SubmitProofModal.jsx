"use client";

import { useCallback, useEffect, useState } from "react";
import { uploadToCloudinary } from "@/lib/upload";
import { Eye, File, Link } from "lucide-react";

export default function SubmitProofModal({ isOpen, onClose, onSubmit, loading }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleRemoveFile = useCallback(() => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl(null);
    }, [previewUrl]);

    const handleClose = useCallback(() => {
        if (loading || uploading) return;
        handleRemoveFile();
        setError("");
        onClose?.();
    }, [loading, uploading, handleRemoveFile, onClose]);

    if (!isOpen) return null;

    // ফাইল সিলেক্ট হ্যান্ডলার
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(file);
        setError("");

        const localUrl = URL.createObjectURL(file);
        setPreviewUrl(localUrl);
    };

    // সাবমিট হ্যান্ডলার
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setError("Please upload a file first.");
            return;
        }

        try {
            setUploading(true);
            setError("");

            const uploadedData = await uploadToCloudinary(selectedFile);
            const uploadedUrl =
                uploadedData?.url ||
                uploadedData?.secure_url ||
                (typeof uploadedData === "string" ? uploadedData : null);

            if (uploadedUrl) {
                await onSubmit?.(uploadedUrl);
                handleRemoveFile();
                onClose?.();
            } else {
                setError("Upload succeeded but no file URL was returned.");
            }
        } catch (err) {
            setError(err?.message || "Failed to upload file. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const isSubmitting = Boolean(loading || uploading);

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
            >
                <h3 className="mb-1.5 flex items-center gap-2 text-base font-bold text-[#111827]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-sm text-[#B45309]">
                        🚀
                    </span>
                    Submit Task For Review
                </h3>
                <p className="mb-4 text-xs text-[#4B5563]">
                    Upload your proof document, screenshot, or video submission.
                </p>

                {error && (
                    <div className="mb-4 rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#991B1B]">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* File Input Box */}
                    {!selectedFile ? (
                        <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D1D5DB] bg-[#FAF8F5] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/40">
                            <div className="flex flex-col items-center justify-center px-4 py-5 text-center">
                                <span className="mb-1 text-2xl">📁</span>
                                <p className="text-xs font-semibold text-[#111827]">
                                    Click to upload proof file
                                </p>
                                <p className="mt-1 text-[10px] text-[#6B7280]">
                                    SVG, PNG, JPG, MP4, or PDF
                                </p>
                            </div>
                            <input
                                type="file"
                                accept="image/*,video/*,application/pdf"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                    ) : (
                        /* File Selected & Preview Link Area */
                        <div className="flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                            <div className="flex min-w-0 items-center gap-3 overflow-hidden">
                                <File className="h-5 w-5 shrink-0 text-[#B45309]" />

                                <div className="flex min-w-0 flex-col">
                                    <span
                                        className="max-w-[200px] truncate text-xs font-semibold text-[#111827]"
                                        title={selectedFile?.name}
                                    >
                                        {selectedFile?.name}
                                    </span>

                                    {previewUrl && (
                                        <a
                                            href={previewUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-0.5 inline-flex w-fit items-center gap-1 text-[11px] font-semibold text-[#B45309] underline hover:text-[#92400E]"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            <span>Preview File</span>
                                            <Link className="h-2.5 w-2.5" />
                                        </a>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleRemoveFile}
                                disabled={isSubmitting}
                                className="ml-2 rounded-lg border border-[#E2E6EC] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#991B1B] transition-colors hover:border-[#991B1B]/40 disabled:opacity-50"
                                title="Remove file"
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 border-t border-[#E2E6EC] pt-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center gap-2 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#FFFFFF] border-t-transparent" />
                                    <span>Uploading &amp; Submitting...</span>
                                </>
                            ) : (
                                "Submit Review"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}