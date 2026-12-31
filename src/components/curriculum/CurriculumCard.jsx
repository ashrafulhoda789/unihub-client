'use client';

import { stripHtmlToText } from '@/lib/htmlText';

const BADGE_STYLES = {
    pdf: 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]',
    video: 'border-[#78350F]/30 bg-[#FAF8F5] text-[#78350F]',
    slide: 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]',
    doc: 'border-[#D1D5DB] bg-[#F5F7FA] text-[#374151]',
};

function getBadgeStyle(type) {
    const key = type?.toLowerCase();
    return BADGE_STYLES[key] || BADGE_STYLES.doc;
}

export default function CurriculumCard({ item, onEdit, onDelete }) {
    const descriptionText = stripHtmlToText(item?.description);

    return (
        <div className="flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border-t-4 border-[#fe741e] bg-[#FFFFFF] p-4 text-[#111827] shadow-md transition-colors hover:border-[#92400E] sm:p-5">
            {/* TOP CONTENT */}
            <div className="min-w-0">
                {/* Document Type + Academic Info */}
                <div className="mb-3 flex min-w-0 flex-col gap-2">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                        <span
                            className={`inline-flex w-fit max-w-full truncate whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider sm:text-xs ${getBadgeStyle(
                                item?.documentType
                            )}`}
                        >
                            {item?.documentType || 'Document'}
                        </span>

                        <span className="shrink-0 text-right text-[10px] font-semibold text-[#4B5563] sm:text-xs">
                            {item?.department}
                        </span>
                    </div>

                    <div className="truncate text-[10px] font-medium text-[#6B7280] sm:text-xs">
                        {item?.semester} Semester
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
                {descriptionText && (
                    <p className="mb-4 line-clamp-3 break-words text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                        {descriptionText}
                    </p>
                )}
            </div>

            {/* BOTTOM CONTENT */}
            <div className="space-y-3 border-t border-[#E2E6EC] pt-4">
                {/* Links */}
                {(item?.fileUrl || item?.resourceLink) && (
                    <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                        {item.fileUrl && (
                            <a
                                href={item.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full truncate rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3 py-2.5 text-center font-semibold text-[#111827] transition-colors hover:border-[#92400E] hover:bg-[#FEF3C7]/50"
                            >
                                📄 Attachment
                            </a>
                        )}

                        {item.resourceLink && (
                            <a
                                href={item.resourceLink}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full truncate rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2.5 text-center font-semibold text-[#92400E] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/50"
                            >
                                🔗 Resource Link
                            </a>
                        )}
                    </div>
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
    );
}
