// src/components/dashboard/workspace/WorkspaceView.jsx
"use client";

import CreateTaskModal from "@/components/dashboard/workspace/CreateTaskModal";
import KanbanBoard from "@/components/dashboard/workspace/KanbanBoard";
import PitchSidebar from "@/components/dashboard/workspace/PitchSidebar";
import WorkspaceChatPanel from "@/components/dashboard/workspace/WorkspaceChatPanel";
import { useCallback, useMemo, useState } from "react";
import { CgAdd } from "react-icons/cg";
import { Kanban, MessageSquare } from "lucide-react";

export default function WorkspaceView({ workspace, initialTasks, currentUserId }) {
    const [tasks, setTasks] = useState(() =>
        Array.isArray(initialTasks) ? initialTasks : []
    );
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("board"); // "board" | "chat"

    const currentUserIdStr = currentUserId?.toString();
    const isSupervisor =
        Boolean(currentUserIdStr) &&
        workspace?.supervisorId?.toString() === currentUserIdStr;

    const members = workspace?.members;
    const membersList = useMemo(
        () => (Array.isArray(members) ? members : []),
        [members]
    );

    const isLeadDev = useMemo(() => {
        if (!currentUserIdStr || membersList.length === 0) {
            return false;
        }
        return membersList.some(
            (m) =>
                m.roleInTeam === "Lead Developer" &&
                (m.userId?._id || m.userId)?.toString() === currentUserIdStr
        );
    }, [membersList, currentUserIdStr]);

    const isMember = useMemo(() => {
        if (!currentUserIdStr) return false;
        if (isSupervisor) return true;
        return membersList.some(
            (m) => (m.userId?._id || m.userId)?.toString() === currentUserIdStr
        );
    }, [currentUserIdStr, isSupervisor, membersList]);

    const workspaceId = workspace?.workspaceId || workspace?._id;

    const handleTaskCreated = useCallback((newTask) => {
        if (!newTask) return;
        setTasks((prev) => [newTask, ...prev]);
    }, []);

    const handleTaskUpdated = useCallback((taskId, newStatus, submissionUrl) => {
        setTasks((prev) =>
            prev.map((t) =>
                t._id === taskId
                    ? { ...t, status: newStatus, ...(submissionUrl && { submissionUrl }) }
                    : t
            )
        );
    }, []);

    const handleTaskDeleted = useCallback((taskId) => {
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
    }, []);

    return (
        <div className="mx-auto max-w-350 space-y-6 bg-[#FFFFFF] text-[#111827]">
            {/* Top Workspace Bar */}
            <div className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 md:flex-row md:items-center">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-[#B45309]"
                />
                <div className="pt-1">
                    <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                        {workspace?.title}{" "}
                        <span className="text-[#B45309]">Workspace</span>
                    </h1>
                    <p className="mt-0.5 text-xs text-[#4B5563]">
                        Manage tasks and track team progress.
                    </p>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    {/* Board | Chat Switcher */}
                    <div className="inline-flex rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-1">
                        <button
                            type="button"
                            onClick={() => setActiveTab("board")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${activeTab === "board"
                                    ? "bg-[#B45309] text-[#FFFFFF]"
                                    : "text-[#4B5563] hover:bg-[#FAF8F5] hover:text-[#111827]"
                                }`}
                        >
                            <Kanban className="h-3.5 w-3.5" />
                            Board
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("chat")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${activeTab === "chat"
                                    ? "bg-[#B45309] text-[#FFFFFF]"
                                    : "text-[#4B5563] hover:bg-[#FAF8F5] hover:text-[#111827]"
                                }`}
                        >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Chat
                        </button>
                    </div>

                    {(isSupervisor || isLeadDev) && (
                        <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(true)}
                            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                        >
                            <CgAdd className="h-4 w-4" /> Create Task
                        </button>
                    )}
                </div>
            </div>

            {/* Layout Main Content */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                {/* Left Sidebar (Project Detail) */}
                <div className="lg:col-span-1">
                    <PitchSidebar pitch={workspace} currentUserId={currentUserId} />
                </div>

                {/* Right Area (Kanban Board OR Lazy-Mounted Chat) */}
                <div className="lg:col-span-3">
                    {activeTab === "board" ? (
                        <KanbanBoard
                            tasks={tasks}
                            currentUserId={currentUserId}
                            isSupervisor={isSupervisor}
                            isLeadDev={isLeadDev}
                            onTaskUpdated={handleTaskUpdated}
                            onTaskDeleted={handleTaskDeleted}
                        />
                    ) : (
                        <WorkspaceChatPanel
                            workspaceId={workspaceId}
                            currentUserId={currentUserIdStr || null}
                            isMember={isMember}
                            membersCount={membersList.length}
                        />
                    )}
                </div>
            </div>

            {isCreateModalOpen && (
                <CreateTaskModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    workspaceId={workspaceId}
                    members={membersList}
                    currentUserId={currentUserId}
                    onTaskCreated={handleTaskCreated}
                />
            )}
        </div>
    );
}