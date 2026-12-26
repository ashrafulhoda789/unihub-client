"use client";

import { File, Plus, Trash2, CheckSquare, Square } from "lucide-react";

export default function FileTree({
    files,
    activeFileId,
    selectedFileIds,
    onSelectFile,
    onToggleSelect,
    onCreateFile,
    onDeleteFile,
}) {
    return (
        <div className="flex h-full w-full flex-col border-r border-[#E2E6EC] bg-[#F5F7FA] p-3 text-[#374151]">
            <div className="mb-2 flex items-center justify-between border-b border-[#E2E6EC] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                    Explorer
                </span>
                <button
                    type="button"
                    onClick={onCreateFile}
                    className="rounded-md border border-[#E2E6EC] bg-[#FFFFFF] p-1 text-[#4B5563] transition-colors hover:border-[#B45309]/40 hover:bg-[#FEF3C7] hover:text-[#92400E]"
                    title="New File"
                >
                    <Plus className="h-4 w-4" />
                </button>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto">
                {Object.values(files)
                    .filter((f) => !f.isFolder)
                    .map((file) => {
                        const isActive = file.id === activeFileId;
                        const isChecked = selectedFileIds.includes(file.id);

                        return (
                            <div
                                key={file.id}
                                onClick={() => onSelectFile(file.id)}
                                className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${isActive
                                        ? "border border-[#D97706]/30 bg-[#FEF3C7] font-semibold text-[#92400E]"
                                        : "border border-transparent text-[#374151] hover:bg-[#ECEFF4] hover:text-[#111827]"
                                    }`}
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    {/* Selection Checkbox */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleSelect(file.id);
                                        }}
                                        className="shrink-0 text-[#6B7280] transition-colors hover:text-[#B45309]"
                                        aria-label={`Select ${file.name}`}
                                    >
                                        {isChecked ? (
                                            <CheckSquare className="h-4 w-4 text-[#B45309]" />
                                        ) : (
                                            <Square className="h-4 w-4 text-[#9CA3AF]" />
                                        )}
                                    </button>

                                    <File
                                        className={`h-4 w-4 shrink-0 ${isActive ? "text-[#B45309]" : "text-[#6B7280]"
                                            }`}
                                    />
                                    <span className="truncate">{file.name}</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteFile(file.id);
                                    }}
                                    className="rounded p-0.5 text-[#6B7280] opacity-0 transition-opacity hover:bg-[#FEF2F2] hover:text-[#991B1B] group-hover:opacity-100"
                                    aria-label={`Delete ${file.name}`}
                                    title="Delete File"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}