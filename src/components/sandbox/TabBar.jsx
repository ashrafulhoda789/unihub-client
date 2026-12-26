"use client";

import { File, X } from "lucide-react";

export default function TabBar({
    files,
    openFileIds,
    activeFileId,
    onSelectFile,
    onCloseTab,
}) {
    return (
        <div className="flex items-center overflow-x-auto border-b border-[#E2E6EC] bg-[#F5F7FA]">
            {openFileIds.map((fileId) => {
                const file = files[fileId];
                if (!file) return null;
                const isActive = fileId === activeFileId;

                return (
                    <div
                        key={fileId}
                        onClick={() => onSelectFile(fileId)}
                        className={`group flex cursor-pointer select-none items-center gap-2 border-r border-[#E2E6EC] px-3 py-2 text-xs transition-colors ${
                            isActive
                                ? "border-t-2 border-t-[#B45309] bg-[#FFFFFF] font-semibold text-[#92400E]"
                                : "text-[#4B5563] hover:bg-[#ECEFF4] hover:text-[#111827]"
                        }`}
                    >
                        <File
                            className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-[#B45309]" : "text-[#6B7280]"
                            }`}
                        />
                        <span className="whitespace-nowrap">{file.name}</span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onCloseTab(fileId);
                            }}
                            aria-label={`Close ${file.name}`}
                            className="rounded p-0.5 text-[#6B7280] opacity-0 transition-opacity hover:bg-[#FEF3C7] hover:text-[#92400E] group-hover:opacity-100"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}