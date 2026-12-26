'use client';

import { useState } from 'react';

const CATEGORY_BADGES = {
    outline: 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]',
    mid: 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]',
    midterm: 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]',
    final: 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]',
    book: 'border-[#78350F]/30 bg-[#FAF8F5] text-[#78350F]',
};

function getCategoryBadgeStyle(category) {
    const key = category?.toLowerCase();
    return (
        CATEGORY_BADGES[key] ||
        'border-[#D1D5DB] bg-[#F5F7FA] text-[#374151]'
    );
}

function getCategoryLabel(category) {
    switch (category?.toLowerCase()) {
        case 'book':
            return 'Book';
        case 'mid':
        case 'midterm':
            return 'Midterm';
        case 'final':
            return 'Final Exam';
        default:
            return category || 'Classroom';
    }
}

export default function ClassroomCard({ item, onEdit, onDelete }) {
    const [previewFile, setPreviewFile] = useState(null);

    const category = item?.classroomCategory || item?.category;
    const resources = Array.isArray(item?.resources) ? item.resources : [];

    return (
        <>
            {/* CARD */}
            <div className="flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl shadow-md border-t-4 border-[#fd731e] bg-[#FFFFFF] p-4 text-[#111827] transition-colors hover:border-[#92400E] sm:p-5">
                {/* TOP CONTENT */}
                <div className="min-w-0">
                    {/* Category + Academic Info */}
                    <div className="mb-3 flex min-w-0 flex-col gap-2">
                        <div className="flex min-w-0 items-center justify-between gap-2">
                            <span
                                className={`inline-flex w-fit max-w-full truncate whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider sm:text-xs ${getCategoryBadgeStyle(
                                    category
                                )}`}
                            >
                                {getCategoryLabel(category)}
                            </span>

                            <span className="shrink-0 text-right text-[10px] font-semibold text-[#4B5563] sm:text-xs">
                                {item?.department}
                            </span>
                        </div>

                        <div className="truncate text-[10px] font-medium text-[#6B7280] sm:text-xs">
                            {item?.semester} Semester
                            {item?.year ? ` • ${item.year}` : ''}
                        </div>
                    </div>

                    {/* Title */}
                    <h3 className="line-clamp-2 break-words text-base font-bold leading-snug text-[#111827] sm:text-lg">
                        {item?.title}
                    </h3>

                    {/* Course */}
                    <p className="mb-2 mt-1 break-words text-xs font-semibold leading-relaxed text-[#B45309]">
                        {item?.courseName}
                        {item?.courseId ? ` (${item.courseId})` : ''}
                    </p>

                    {/* Description */}
                    {item?.description && (
                        <p className="mb-4 line-clamp-3 break-words text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                            {item.description}
                        </p>
                    )}
                </div>

                {/* BOTTOM CONTENT */}
                <div className="space-y-3 border-t border-[#E2E6EC] pt-4">
                    {/* Attachments */}
                    {resources.length > 0 ? (
                        <div className="min-w-0 space-y-1.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] sm:text-[11px]">
                                Attachments ({resources.length})
                            </p>

                            <div className="max-h-28 space-y-1 overflow-y-auto pr-1">
                                {resources.map((res, idx) => (
                                    <button
                                        key={`${res?.publicId || res?.fileUrl || idx}`}
                                        type="button"
                                        onClick={() => setPreviewFile(res)}
                                        className="group flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2 text-left text-xs transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/50"
                                    >
                                        <span className="min-w-0 truncate font-medium text-[#111827] group-hover:text-[#92400E]">
                                            📄 {res?.fileName || `Attachment ${idx + 1}`}
                                        </span>

                                        <span className="shrink-0 text-[10px] font-semibold text-[#B45309]">
                                            Preview
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : item?.fileUrl ? (
                        <button
                            type="button"
                            onClick={() =>
                                setPreviewFile({
                                    fileUrl: item.fileUrl,
                                    fileName: item.title,
                                })
                            }
                            className="group flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5 text-left text-xs transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/50"
                        >
                            <span className="min-w-0 truncate font-medium text-[#111827] group-hover:text-[#92400E]">
                                📄 View Attached Document
                            </span>

                            <span className="shrink-0 text-[10px] font-semibold text-[#B45309]">
                                Preview
                            </span>
                        </button>
                    ) : null}

                    {/* Resource Link */}
                    {item?.resourceLink && (
                        <a
                            href={item.resourceLink}
                            target="_blank"
                            rel="noreferrer"
                            className="block w-full truncate rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2.5 text-center text-xs font-semibold text-[#92400E] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/50"
                        >
                            🔗 Reference Link
                        </a>
                    )}

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                        <button
                            type="button"
                            onClick={() => onEdit?.(item)}
                            className="w-full rounded-lg border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-2 font-semibold text-[#92400E] transition-colors hover:bg-[#FDE68A] sm:py-1.5"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() => onDelete?.(item?._id, item?.title)}
                            className="w-full rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-2 font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2] sm:py-1.5"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>

            {/* PREVIEW MODAL */}
            {previewFile && (
                <div
                    onClick={() => setPreviewFile(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-2 sm:p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#eaece2] bg-[#FFFFFF] text-[#111827] sm:h-[85vh] sm:rounded-2xl"
                    >
                        {/* Modal Header */}
                        <div className="flex flex-col gap-3 border-b border-[#E2E6EC] bg-[#FAF8F5] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                            <div className="min-w-0 flex-1">
                                <h3 className="truncate text-sm font-bold text-[#111827] sm:text-base">
                                    {previewFile?.fileName || item?.title}
                                </h3>

                                <p className="mt-0.5 text-[10px] font-semibold text-[#B45309] sm:text-xs">
                                    Document Preview
                                </p>
                            </div>

                            <div className="flex w-full items-center gap-2 sm:w-auto">
                                {previewFile?.fileUrl && (
                                    <a
                                        href={previewFile.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex-1 whitespace-nowrap rounded-lg bg-[#B45309] px-3 py-2 text-center text-[10px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:flex-none sm:py-1.5 sm:text-xs"
                                    >
                                        Open in New Tab ↗
                                    </a>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setPreviewFile(null)}
                                    className="shrink-0 rounded-lg p-2 font-bold text-[#6B7280] transition-colors hover:bg-[#E2E6EC] hover:text-[#111827]"
                                    aria-label="Close preview"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* Iframe */}
                        <div className="min-h-0 flex-1 bg-[#F5F7FA] p-1.5 sm:p-2">
                            <iframe
                                src={previewFile?.fileUrl}
                                className="h-full w-full rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] sm:rounded-xl"
                                title="Resource Preview"
                            />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}