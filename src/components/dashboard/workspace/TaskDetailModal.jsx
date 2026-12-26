"use client";

import { useMemo } from "react";
import {
    Eye,
    Calendar,
    User,
    FileText,
    CheckCircle2,
    Clock,
    AlertCircle,
    Paperclip,
} from "lucide-react";

const STATUS_CONFIG = {
    TODO: {
        label: "To Do",
        bg: "border-[#D1D5DB] bg-[#F5F7FA] text-[#374151]",
    },
    IN_PROGRESS: {
        label: "In Progress",
        bg: "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]",
    },
    IN_REVIEW: {
        label: "In Review",
        bg: "border-[#78350F]/30 bg-[#FAF8F5] text-[#78350F]",
    },
    DONE: {
        label: "Done",
        bg: "border-[#B45309]/40 bg-[#FEF3C7] text-[#78350F]",
    },
    BACKLOG: {
        label: "Backlog",
        bg: "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]",
    },
};

const DUE_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
});

function formatDueDate(dateValue) {
    if (!dateValue) return "No due date set";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "No due date set";
    return DUE_DATE_FORMATTER.format(parsed);
}

export default function TaskDetailModal({
    isOpen,
    onClose,
    task,
    isSupervisor,
    onStatusChange,
}) {
    const formattedDueDate = useMemo(
        () => formatDueDate(task?.dueDate),
        [task?.dueDate]
    );

    if (!isOpen || !task) return null;

    const currentStatus = STATUS_CONFIG[task.status] || STATUS_CONFIG.TODO;

    const initialFileUrl =
        Array.isArray(task.attachments) && task.attachments.length > 0
            ? task.attachments[0]
            : task.attachmentUrl || task.fileUrl;

    const assignees = Array.isArray(task.assigneeDetails)
        ? task.assigneeDetails
        : [];

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-5 text-[#111827] sm:p-6"
            >
                {/* Header: Title & Close button */}
                <div className="flex items-start justify-between gap-3 border-b border-[#E2E6EC] pb-4">
                    <div className="space-y-1.5 pr-6">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${currentStatus.bg}`}
                        >
                            {task.status === "DONE" && (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {task.status === "BACKLOG" && (
                                <AlertCircle className="h-3.5 w-3.5" />
                            )}
                            {(task.status === "IN_PROGRESS" ||
                                task.status === "IN_REVIEW") && (
                                    <Clock className="h-3.5 w-3.5" />
                                )}
                            {currentStatus.label}
                        </span>
                        <h2 className="text-base font-bold leading-snug text-[#111827] sm:text-lg">
                            {task.title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close task details"
                        className="shrink-0 rounded-lg p-1.5 text-lg text-[#6B7280] transition-colors hover:bg-[#FAF8F5] hover:text-[#111827]"
                    >
                        ✕
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-5 overflow-y-auto py-4 pr-1 text-[#374151]">
                    {/* Description */}
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
                            <FileText className="h-4 w-4 text-[#B45309]" />
                            <span>Description</span>
                        </div>
                        <div className="whitespace-pre-wrap rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#374151]">
                            {task.description || (
                                <span className="italic text-[#6B7280]">
                                    No description provided.
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Task Attachment */}
                    {initialFileUrl && (
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
                                <Paperclip className="h-4 w-4 text-[#B45309]" />
                                <span>Attached File</span>
                            </div>
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="text-lg">📁</span>
                                    <span className="truncate text-xs font-medium text-[#111827]">
                                        Task Resource / Instruction File
                                    </span>
                                </div>
                                <a
                                    href={initialFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E] underline transition-colors hover:bg-[#FDE68A]"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>View / Download</span>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Meta Grid: Assignees & Due Date */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {/* Assignees */}
                        <div className="space-y-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
                                <User className="h-4 w-4 text-[#B45309]" />
                                <span>Assignees ({assignees.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                                {assignees.length > 0 ? (
                                    assignees.map((assignee, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-1.5 rounded-full border border-[#E2E6EC] bg-[#FFFFFF] px-2.5 py-1 text-[11px]"
                                        >
                                            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FEF3C7] text-[9px] font-bold uppercase text-[#92400E]">
                                                {assignee.name
                                                    ? assignee.name.charAt(0)
                                                    : "U"}
                                            </div>
                                            <span className="max-w-[100px] truncate font-medium text-[#111827]">
                                                {assignee.name || "User"}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-xs italic text-[#6B7280]">
                                        No assignees
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Due Date */}
                        <div className="space-y-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
                                <Calendar className="h-4 w-4 text-[#B45309]" />
                                <span>Due Date</span>
                            </div>
                            <p className="pt-1 text-xs font-semibold text-[#111827]">
                                {formattedDueDate}
                            </p>
                        </div>
                    </div>

                    {/* Submission / Proof Link */}
                    {task.submissionUrl && (
                        <div className="space-y-2 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7]/60 p-3.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                                    <span>🚀</span> Submitted Proof
                                </span>
                                <a
                                    href={task.submissionUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#B45309]/30 bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#92400E] underline transition-colors hover:bg-[#FAF8F5]"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>View Proof</span>
                                </a>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Controls: Change Status */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E6EC] pt-4 sm:flex-row">
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <span className="shrink-0 text-xs font-medium text-[#4B5563]">
                            Change Status:
                        </span>
                        <select
                            value={task.status}
                            onChange={(e) =>
                                onStatusChange?.(task, e.target.value)
                            }
                            className="w-full cursor-pointer rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#111827] focus:border-[#B45309] focus:outline-none sm:w-auto"
                        >
                            <option value="TODO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="IN_REVIEW">In Review</option>
                            {isSupervisor && <option value="DONE">Done</option>}
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full rounded-xl bg-[#B45309] px-5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:w-auto"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}