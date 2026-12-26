// src/components/dashboard/workspace/CreateTaskModal.jsx
"use client";

import { useRouter } from "next/navigation";
import { createTask } from "@/lib/action/tasks";
import { uploadToCloudinary } from "@/lib/upload";
import { Eye, File, Link } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

function extractCreatedTask(res, fallbackPayload) {
    if (!res || typeof res !== "object") return null;
    if (res.task && typeof res.task === "object") return res.task;
    if (res.data && typeof res.data === "object" && (res.data._id || res.data.id || res.data.title)) {
        return res.data;
    }
    if (res._id || res.id) return res;
    if (res.success === true) {
        return {
            _id: `temp-${Date.now()}`,
            ...fallbackPayload,
            assigneeDetails: [],
        };
    }
    return null;
}

export default function CreateTaskModal({
    isOpen,
    onClose,
    workspaceId,
    members,
    currentUserId,
    onTaskCreated,
}) {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("TODO");
    const [assignedTo, setAssignedTo] = useState([]);
    const [dueDate, setDueDate] = useState("");

    // File upload states
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreviewUrl, setFilePreviewUrl] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (filePreviewUrl) {
                URL.revokeObjectURL(filePreviewUrl);
            }
        };
    }, [filePreviewUrl]);

    const toggleAssignee = useCallback((userId) => {
        setAssignedTo((prev) =>
            prev.includes(userId)
                ? prev.filter((id) => id !== userId)
                : [...prev, userId]
        );
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }

        setSelectedFile(file);
        const localUrl = URL.createObjectURL(file);
        setFilePreviewUrl(localUrl);
    };

    const handleRemoveFile = useCallback(() => {
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }
        setSelectedFile(null);
        setFilePreviewUrl(null);
    }, [filePreviewUrl]);

    const resetForm = useCallback(() => {
        setTitle("");
        setDescription("");
        setStatus("TODO");
        setAssignedTo([]);
        setDueDate("");
        handleRemoveFile();
        setError("");
    }, [handleRemoveFile]);

    const handleClose = useCallback(() => {
        if (loading) return;
        resetForm();
        onClose?.();
    }, [loading, resetForm, onClose]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            let uploadedFileObj = null;

            if (selectedFile) {
                uploadedFileObj = await uploadToCloudinary(selectedFile);
            }
            const fileUrl =
                uploadedFileObj?.secure_url ||
                uploadedFileObj?.url ||
                (typeof uploadedFileObj === "string"
                    ? uploadedFileObj
                    : null);

            const payload = {
                workspaceId,
                title: title.trim(),
                description: description.trim(),
                status,
                assignedTo,
                dueDate,
                createdBy: currentUserId,
                attachments: fileUrl ? [fileUrl] : [],
            };

            const res = await createTask(payload);
            const createdTask = extractCreatedTask(res, payload);
            const isExplicitFailure =
                res?.success === false || Boolean(res?.error);

            if (createdTask && !isExplicitFailure) {
                onTaskCreated?.(createdTask);
                resetForm();
                onClose?.();
                router.refresh();
            } else if (createdTask && res?.error && /revalidate|cache/i.test(String(res.error))) {
                // DB write succeeded, only post-write cache/revalidate threw
                onTaskCreated?.(createdTask);
                resetForm();
                onClose?.();
                router.refresh();
            } else {
                setError(res?.error || res?.message || "Failed to create task");
            }
        } catch (err) {
            setError(err?.message || "Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative my-8 w-full max-w-lg rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
            >
                <div className="mb-5 flex items-center justify-between border-b border-[#E2E6EC] pb-3">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-[#111827]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-sm font-bold text-[#B45309]">
                            +
                        </span>
                        Create New Task
                    </h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg px-2 py-1 text-base font-bold text-[#6B7280] transition-colors hover:bg-[#FAF8F5] hover:text-[#111827] disabled:opacity-50"
                    >
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Title */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Task Title *
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Implement Authentication System"
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    {/* Status Select */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Status
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        >
                            <option value="TODO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="IN_REVIEW">In Review</option>
                        </select>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Description
                        </label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add task details, requirements, or links..."
                            className="w-full resize-none rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    {/* File Attachment & Preview Link */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Attachment (Images, Videos, PDFs)
                        </label>
                        <input
                            type="file"
                            accept="image/*,video/*,.pdf"
                            onChange={handleFileChange}
                            className="w-full cursor-pointer rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] p-1 text-xs text-[#4B5563] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#FEF3C7] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#92400E] hover:file:bg-[#FDE68A]"
                        />

                        {selectedFile && (
                            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <File className="h-5 w-5 shrink-0 text-[#B45309]" />

                                    <div className="flex min-w-0 flex-col">
                                        <span
                                            className="max-w-[200px] truncate text-xs font-semibold text-[#111827]"
                                            title={selectedFile?.name}
                                        >
                                            {selectedFile?.name}
                                        </span>

                                        {filePreviewUrl && (
                                            <a
                                                href={filePreviewUrl}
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
                                    disabled={loading}
                                    className="ml-2 rounded-lg border border-[#E2E6EC] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#991B1B] transition-colors hover:border-[#991B1B]/40 disabled:opacity-50"
                                    title="Remove file"
                                >
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Due Date *
                        </label>
                        <input
                            type="datetime-local"
                            required
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    {/* Assign Members */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                            Assign Members
                        </label>
                        <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5">
                            {members?.map((member) => {
                                const memberId = member.userId || member._id;
                                const isSelected = assignedTo.includes(memberId);
                                return (
                                    <button
                                        type="button"
                                        key={memberId}
                                        onClick={() => toggleAssignee(memberId)}
                                        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${isSelected
                                                ? "border-[#B45309] bg-[#FEF3C7] text-[#92400E]"
                                                : "border-[#D1D5DB] bg-[#FFFFFF] text-[#4B5563] hover:border-[#92400E] hover:text-[#111827]"
                                            }`}
                                    >
                                        <span
                                            className={`h-2 w-2 rounded-full ${isSelected
                                                    ? "bg-[#B45309]"
                                                    : "bg-[#9CA3AF]"
                                                }`}
                                        />
                                        {member.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 border-t border-[#E2E6EC] pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={loading}
                            className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl bg-[#B45309] px-5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#FFFFFF] border-t-transparent" />
                                    <span>Creating...</span>
                                </>
                            ) : (
                                "Create Task"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}