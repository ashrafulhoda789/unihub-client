"use client";

import { useEffect, useState } from "react";
import { HiXMark, HiMagnifyingGlassPlus } from "react-icons/hi2";

export default function AvatarLightbox({ src, alt, fallbackLetter, roleBadge }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    if (!src) {
        return (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#eaece2] bg-[#FEF3C7] text-lg font-bold text-[#92400E] sm:h-16 sm:w-16 md:h-20 md:w-20 md:text-xl">
                {fallbackLetter}
            </div>
        );
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={`View ${alt} in full size`}
                className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#eaece2] bg-white transition-all hover:border-[#B45309]/50 hover:ring-2 hover:ring-[#B45309]/20 focus:outline-none focus:ring-2 focus:ring-[#B45309] sm:h-16 sm:w-16 md:h-20 md:w-20"
            >
                <img
                    src={src}
                    alt={alt}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all group-hover:bg-black/35 group-hover:opacity-100">
                    <HiMagnifyingGlassPlus className="h-5 w-5" />
                </span>
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${alt} preview`}
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-[#eaece2] px-4 py-3">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#111827]">
                                    {alt}
                                </p>
                                {roleBadge && (
                                    <p className="text-[11px] font-medium text-[#6B7280]">
                                        {roleBadge}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close image preview"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#eaece2] bg-white text-[#374151] transition-colors hover:bg-[#F3EFE9] hover:text-[#111827]"
                            >
                                <HiXMark className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex max-h-[75vh] items-center justify-center bg-[#111827]/5 p-3 sm:p-5">
                            <img
                                src={src}
                                alt={alt}
                                className="max-h-[68vh] w-auto max-w-full rounded-xl border border-[#eaece2] bg-white object-contain shadow-sm"
                            />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}