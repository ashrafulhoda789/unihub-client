"use client";

import { useState, useMemo, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import SubmitProofModal from "./SubmitProofModal";
import TaskDetailModal from "./TaskDetailModal";
import { deleteTask, updateTaskStatus } from "@/lib/action/tasks";

const MAIN_COLUMNS = [
    {
        id: "TODO",
        label: "To Do",
        headerClass: "border-[#E2E6EC] bg-[#FAF8F5] text-[#374151]",
        countClass: "border-[#D1D5DB] bg-[#FFFFFF] text-[#4B5563]",
    },
    {
        id: "IN_PROGRESS",
        label: "In Progress",
        headerClass: "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]",
        countClass: "border-[#B45309]/30 bg-[#FFFFFF] text-[#92400E]",
    },
    {
        id: "IN_REVIEW",
        label: "In Review",
        headerClass: "border-[#E2E6EC] bg-[#F5F7FA] text-[#78350F]",
        countClass: "border-[#D1D5DB] bg-[#FFFFFF] text-[#78350F]",
    },
    {
        id: "DONE",
        label: "Done",
        headerClass: "border-[#78350F]/30 bg-[#FAF8F5] text-[#78350F]",
        countClass: "border-[#78350F]/30 bg-[#FEF3C7] text-[#78350F]",
    },
];

const BACKLOG_COLUMN = {
    id: "BACKLOG",
    label: "Backlog (Overdue Tasks)",
    headerClass: "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]",
    countClass: "border-[#991B1B]/30 bg-[#FFFFFF] text-[#991B1B]",
};

const DUE_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
});

function formatDueDate(dateValue) {
    if (!dateValue) return "No date";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "No date";
    return DUE_DATE_FORMATTER.format(parsed);
}

export default function KanbanBoard({
    tasks = [],
    currentUserId,
    isSupervisor,
    isLeadDev,
    onTaskUpdated,
    onTaskDeleted,
}) {
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [selectedTaskForReview, setSelectedTaskForReview] = useState(null);
    const [loadingTaskId, setLoadingTaskId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMessage, setModalMessage] = useState("");

    // Task Detail Modal State
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTaskForDetail, setSelectedTaskForDetail] = useState(null);

    // Delete Confirmation Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [taskToDeleteId, setTaskToDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const safeTasks = useMemo(
        () => (Array.isArray(tasks) ? tasks : []),
        [tasks]
    );

    const groupedTasks = useMemo(() => {
        const buckets = {
            TODO: [],
            IN_PROGRESS: [],
            IN_REVIEW: [],
            DONE: [],
            BACKLOG: [],
        };
        for (const task of safeTasks) {
            if (buckets[task.status]) {
                buckets[task.status].push(task);
            } else {
                buckets.TODO.push(task);
            }
        }
        return buckets;
    }, [safeTasks]);

    const handleStatusChange = useCallback(
        async (taskId, targetStatus, submissionUrl = null) => {
            setLoadingTaskId(taskId);
            try {
                const res = await updateTaskStatus(taskId, {
                    targetStatus,
                    userId: currentUserId,
                    submissionUrl,
                });

                if (res?.success) {
                    onTaskUpdated?.(taskId, targetStatus, submissionUrl);

                    setSelectedTaskForDetail((prev) =>
                        prev && prev._id === taskId
                            ? { ...prev, status: targetStatus, submissionUrl }
                            : prev
                    );
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingTaskId(null);
            }
        },
        [currentUserId, onTaskUpdated]
    );

    const initiateStatusChange = useCallback(
        (task, newStatus) => {
            if (newStatus === "DONE" && !isSupervisor) {
                setModalMessage("Only Supervisor can move tasks to DONE.");
                setIsModalOpen(true);
                return;
            }

            if (newStatus === "IN_REVIEW") {
                setSelectedTaskForReview({
                    taskId: task._id,
                    targetStatus: newStatus,
                });
                setReviewModalOpen(true);
            } else {
                handleStatusChange(task._id, newStatus);
            }
        },
        [isSupervisor, handleStatusChange]
    );

    const handleProofSubmit = useCallback(
        (submissionUrl) => {
            if (selectedTaskForReview) {
                handleStatusChange(
                    selectedTaskForReview.taskId,
                    selectedTaskForReview.targetStatus,
                    submissionUrl
                );
                setReviewModalOpen(false);
                setSelectedTaskForReview(null);
            }
        },
        [selectedTaskForReview, handleStatusChange]
    );

    const handleCardClick = useCallback((task) => {
        setSelectedTaskForDetail(task);
        setDetailModalOpen(true);
    }, []);

    const openDeleteConfirmModal = useCallback((taskId) => {
        setTaskToDeleteId(taskId);
        setDeleteModalOpen(true);
    }, []);

    const confirmDelete = useCallback(async () => {
        if (!taskToDeleteId) return;
        setIsDeleting(true);
        try {
            const res = await deleteTask(taskToDeleteId);
            if (res?.success) {
                onTaskDeleted?.(taskToDeleteId);
                if (selectedTaskForDetail?._id === taskToDeleteId) {
                    setDetailModalOpen(false);
                    setSelectedTaskForDetail(null);
                }
            }
        } catch (err) {
            console.error("Failed to delete task:", err);
        } finally {
            setIsDeleting(false);
            setDeleteModalOpen(false);
            setTaskToDeleteId(null);
        }
    }, [taskToDeleteId, onTaskDeleted, selectedTaskForDetail]);

    const onDragEnd = useCallback(
        (result) => {
            const { destination, source, draggableId } = result;
            if (!destination) return;

            if (
                destination.droppableId === source.droppableId &&
                destination.index === source.index
            ) {
                return;
            }

            const targetStatus = destination.droppableId;
            const task = safeTasks.find((t) => t._id === draggableId);
            if (!task) return;

            initiateStatusChange(task, targetStatus);
        },
        [safeTasks, initiateStatusChange]
    );

    const renderTaskCard = (task, index, isBacklog = false) => (
        <Draggable key={task._id} draggableId={task._id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={() => handleCardClick(task)}
                    className={`group relative cursor-pointer space-y-2.5 rounded-xl border bg-[#FFFFFF] p-3 text-[#111827] transition-colors sm:space-y-3 sm:p-3.5 ${
                        snapshot.isDragging
                            ? "border-[#B45309] ring-2 ring-[#FEF3C7]"
                            : "border-[#E2E6EC] hover:border-[#92400E]"
                    }`}
                >
                    <div className="flex items-start justify-between gap-2">
                        <h4 className="line-clamp-2 text-xs font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#B45309]">
                            {task.title}
                        </h4>
                        {(isSupervisor || isLeadDev) && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openDeleteConfirmModal(task._id);
                                }}
                                className="shrink-0 rounded p-1 text-xs text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B] sm:opacity-0 sm:group-hover:opacity-100"
                                title="Delete Task"
                            >
                                🗑️
                            </button>
                        )}
                    </div>

                    {task.description && (
                        <p className="line-clamp-2 text-[11px] text-[#4B5563]">
                            {task.description}
                        </p>
                    )}

                    {task.submissionUrl && (
                        <div
                            className="break-all rounded-lg border border-[#E2E6EC] bg-[#FAF8F5] p-1.5 text-[10px]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <span className="text-[#4B5563]">Submission: </span>
                            <a
                                href={task.submissionUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block max-w-[140px] truncate align-bottom font-semibold text-[#B45309] underline hover:text-[#92400E] sm:max-w-[180px]"
                            >
                                View Proof Link
                            </a>
                        </div>
                    )}

                    <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2 text-[10px] text-[#4B5563]">
                        <div className="flex shrink-0 -space-x-1 overflow-hidden">
                            {task.assigneeDetails?.map((assignee, idx) => (
                                <div
                                    key={idx}
                                    title={assignee.name || "User"}
                                    className="flex h-5 w-5 items-center justify-center rounded-full border border-[#FFFFFF] bg-[#FEF3C7] text-[9px] font-bold uppercase text-[#92400E]"
                                >
                                    {assignee.name
                                        ? assignee.name.charAt(0)
                                        : "U"}
                                </div>
                            ))}
                        </div>
                        <span
                            className={`truncate ${
                                isBacklog
                                    ? "font-semibold text-[#991B1B]"
                                    : "text-[#4B5563]"
                            }`}
                        >
                            📅 {formatDueDate(task.dueDate)}
                        </span>
                    </div>

                    {!isBacklog && (
                        <div
                            className="flex items-center justify-between gap-2 border-t border-[#E2E6EC] pt-2"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <span className="shrink-0 text-[10px] text-[#6B7280]">
                                Move to:
                            </span>
                            <select
                                value={task.status}
                                disabled={loadingTaskId === task._id}
                                onChange={(e) =>
                                    initiateStatusChange(task, e.target.value)
                                }
                                className="max-w-[120px] cursor-pointer rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-2 py-1 text-[10px] font-medium text-[#111827] focus:border-[#B45309] focus:outline-none sm:max-w-none"
                            >
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="IN_REVIEW">In Review</option>
                                {isSupervisor && (
                                    <option value="DONE">Done</option>
                                )}
                            </select>
                        </div>
                    )}
                </div>
            )}
        </Draggable>
    );

    const backlogTasks = groupedTasks.BACKLOG;

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="w-full space-y-4 bg-[#FFFFFF] pb-6 text-[#111827] sm:space-y-6">
                {/* 1. Main Columns */}
                <div className="w-full">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {MAIN_COLUMNS.map((column) => {
                            const columnTasks = groupedTasks[column.id] || [];

                            return (
                                <div
                                    key={column.id}
                                    className="flex min-h-[250px] flex-col rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:min-h-[350px] lg:h-[70vh]"
                                >
                                    <div
                                        className={`mb-3 flex items-center justify-between rounded-xl border px-3 py-2.5 ${column.headerClass}`}
                                    >
                                        <span className="text-xs font-bold uppercase tracking-wider">
                                            {column.label}
                                        </span>
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${column.countClass}`}
                                        >
                                            {columnTasks.length}
                                        </span>
                                    </div>

                                    <Droppable droppableId={column.id}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                className={`min-h-[150px] flex-1 space-y-3 overflow-y-auto rounded-xl pr-1 transition-colors ${
                                                    snapshot.isDraggingOver
                                                        ? "bg-[#FEF3C7]/60 ring-1 ring-[#B45309]/40"
                                                        : ""
                                                }`}
                                            >
                                                {columnTasks.map((task, index) =>
                                                    renderTaskCard(
                                                        task,
                                                        index,
                                                        false
                                                    )
                                                )}
                                                {provided.placeholder}

                                                {columnTasks.length === 0 &&
                                                    !snapshot.isDraggingOver && (
                                                        <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFFFF]/60 text-[11px] text-[#6B7280] sm:h-24">
                                                            No tasks
                                                        </div>
                                                    )}
                                            </div>
                                        )}
                                    </Droppable>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Bottom Backlog Section */}
                <div className="w-full rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:p-4">
                    <div
                        className={`mb-3 flex items-center justify-between rounded-xl border px-3 py-2.5 sm:mb-4 ${BACKLOG_COLUMN.headerClass}`}
                    >
                        <span className="text-xs font-bold uppercase tracking-wider">
                            {BACKLOG_COLUMN.label}
                        </span>
                        <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${BACKLOG_COLUMN.countClass}`}
                        >
                            {backlogTasks.length}
                        </span>
                    </div>

                    <Droppable droppableId={BACKLOG_COLUMN.id}>
                        {(provided, snapshot) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className={`rounded-xl transition-colors ${
                                    snapshot.isDraggingOver
                                        ? "bg-[#FEF2F2] p-2 ring-1 ring-[#991B1B]/30"
                                        : ""
                                }`}
                            >
                                {backlogTasks.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        {backlogTasks.map((task, index) =>
                                            renderTaskCard(task, index, true)
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex h-16 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFFFF]/60 text-[11px] text-[#6B7280] sm:h-20">
                                        No overdue backlog tasks
                                    </div>
                                )}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </div>

                {/* Task Details Modal */}
                <TaskDetailModal
                    isOpen={detailModalOpen}
                    onClose={() => {
                        setDetailModalOpen(false);
                        setSelectedTaskForDetail(null);
                    }}
                    task={selectedTaskForDetail}
                    isSupervisor={isSupervisor}
                    onStatusChange={(task, newStatus) =>
                        initiateStatusChange(task, newStatus)
                    }
                />

                {/* Submit Proof Modal */}
                <SubmitProofModal
                    isOpen={reviewModalOpen}
                    onClose={() => setReviewModalOpen(false)}
                    onSubmit={handleProofSubmit}
                    loading={loadingTaskId !== null}
                />
            </div>

            {/* Permission Restriction Modal */}
            {isModalOpen && (
                <div
                    onClick={() => setIsModalOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-xs rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-5 text-center text-[#111827] sm:max-w-sm sm:p-6"
                    >
                        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#B45309]/30 bg-[#FEF3C7] text-lg text-[#92400E] sm:mb-4 sm:h-12 sm:w-12">
                            ⚠️
                        </div>
                        <h3 className="mb-2 text-sm font-bold text-[#111827] sm:text-base">
                            Access Restricted
                        </h3>
                        <p className="mb-5 text-xs text-[#4B5563]">
                            {modalMessage}
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="w-full rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                        >
                            Understood
                        </button>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div
                    onClick={() => {
                        if (isDeleting) return;
                        setDeleteModalOpen(false);
                        setTaskToDeleteId(null);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-xs rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-5 text-center text-[#111827] sm:max-w-sm sm:p-6"
                    >
                        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#991B1B]/30 bg-[#FEF2F2] text-lg text-[#991B1B] sm:mb-4 sm:h-12 sm:w-12 sm:text-xl">
                            🗑️
                        </div>
                        <h3 className="mb-2 text-sm font-bold text-[#111827] sm:text-base">
                            Delete Task?
                        </h3>
                        <p className="mb-5 text-xs text-[#4B5563]">
                            Are you sure you want to delete this task? This
                            action cannot be undone.
                        </p>
                        <div className="flex gap-2.5 sm:gap-3">
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => {
                                    setDeleteModalOpen(false);
                                    setTaskToDeleteId(null);
                                }}
                                className="flex-1 rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50 sm:px-4"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={confirmDelete}
                                className="flex-1 rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-50 sm:px-4"
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DragDropContext>
    );
}