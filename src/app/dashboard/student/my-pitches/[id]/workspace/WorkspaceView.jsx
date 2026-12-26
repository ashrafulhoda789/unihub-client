"use client";

import CreateTaskModal from "@/components/dashboard/workspace/CreateTaskModal";
import KanbanBoard from "@/components/dashboard/workspace/KanbanBoard";
import PitchSidebar from "@/components/dashboard/workspace/PitchSidebar";
import { useState } from "react";
import { CgAdd } from "react-icons/cg";

export default function WorkspaceView({ workspace, initialTasks, currentUserId }) {
    const [tasks, setTasks] = useState(Array.isArray(initialTasks) ? initialTasks : []);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const isSupervisor = workspace?.supervisorId?.toString() === currentUserId;
    const leadMember = workspace?.members?.find((m) => m.roleInTeam === "Lead Developer");
    const isLeadDev = Boolean(leadMember && leadMember.userId?.toString() === currentUserId);

    const handleTaskCreated = (newTask) => {
        setTasks((prev) => [newTask, ...prev]);
    };

    const handleTaskUpdated = (taskId, newStatus, submissionUrl) => {
        setTasks((prev) =>
            prev.map((t) =>
                t._id === taskId
                    ? { ...t, status: newStatus, ...(submissionUrl && { submissionUrl }) }
                    : t
            )
        );
    };

    const handleTaskDeleted = (taskId) => {
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
    };

    return (
        <div className="space-y-6 bg-[#FFFFFF] p-6 text-[#111827]">
            {/* Top Workspace Bar */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 md:flex-row md:items-center">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#111827]">
                        <span className="text-[#B45309]">{workspace?.title}</span> Workspace
                    </h1>
                    <p className="text-xs text-[#4B5563]">
                        Manage tasks and track team progress.
                    </p>
                </div>

                {/* শুধুমাত্র Supervisor ও Lead Developer বাটন দেখতে পাবে */}
                {(isSupervisor || isLeadDev) && (
                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        <CgAdd className="h-4 w-4" />
                        <span>Create Task</span>
                    </button>
                )}
            </div>

            {/* Layout Main Content */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                {/* Left Sidebar (Project Detail) */}
                <div className="lg:col-span-1">
                    <PitchSidebar pitch={workspace} currentUserId={currentUserId} />
                </div>

                {/* Right Area (Kanban Board) */}
                <div className="lg:col-span-3">
                    <KanbanBoard
                        tasks={tasks}
                        currentUserId={currentUserId}
                        isSupervisor={isSupervisor}
                        isLeadDev={isLeadDev}
                        onTaskUpdated={handleTaskUpdated}
                        onTaskDeleted={handleTaskDeleted}
                    />
                </div>
            </div>

            <CreateTaskModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                workspaceId={workspace?.workspaceId || workspace?._id}
                members={workspace?.members || []}
                currentUserId={currentUserId}
                onTaskCreated={handleTaskCreated}
            />
        </div>
    );
}