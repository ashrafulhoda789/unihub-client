/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Layers,
    CheckSquare,
    CheckCircle2,
    UserPlus,
    Loader2,
    AlertCircle,
    Mail,
    ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { getPitchForSpecificUser } from '@/lib/api/myPitch';
import { getWorkspaceTasks } from '@/lib/api/tasks';
import { getOwnerIncomingRequests } from '@/lib/api/joinRequest';

function isTaskCompleted(task) {
    const status = (task?.status || task?.state || '').toUpperCase();
    return status === 'COMPLETED' || status === 'DONE';
}

export default function StudentDashboardPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id || session?.user?._id || '';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Dashboard Data States
    const [assignedPitches, setAssignedPitches] = useState([]);
    const [workspaceTasks, setWorkspaceTasks] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);

    const fetchDashboardData = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const [pitchRes, requestRes] = await Promise.all([
                getPitchForSpecificUser(userId),
                getOwnerIncomingRequests(userId),
            ]);

            const userPitches = pitchRes?.success
                ? pitchRes.data || pitchRes.pitches || []
                : Array.isArray(pitchRes)
                  ? pitchRes
                  : pitchRes?.data || [];
            setAssignedPitches(userPitches);

            const requestsData = requestRes?.success
                ? requestRes.data || requestRes.requests || []
                : Array.isArray(requestRes)
                  ? requestRes
                  : requestRes?.data || [];
            setIncomingRequests(requestsData);

            // Fetch tasks for all pitch workspaces in parallel
            const taskResults = await Promise.all(
                userPitches.map(async (pitch) => {
                    const wsId = pitch.workspaceId || pitch._id || pitch.id;
                    if (!wsId) return [];
                    const taskRes = await getWorkspaceTasks(wsId);
                    const tasksData = taskRes?.success
                        ? taskRes.data || taskRes.tasks || []
                        : Array.isArray(taskRes)
                          ? taskRes
                          : taskRes?.data || [];
                    if (!Array.isArray(tasksData)) return [];
                    return tasksData.map((t) => ({
                        ...t,
                        workspaceId: wsId,
                        pitchId: pitch._id || pitch.id,
                    }));
                })
            );
            setWorkspaceTasks(taskResults.flat());
        } catch (err) {
            setError(err?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Stat Calculations
    const totalAssignedPitch = assignedPitches.length;
    const totalSelfAssignedTask = workspaceTasks.length;
    const totalCompletedTask = useMemo(
        () => workspaceTasks.filter(isTaskCompleted).length,
        [workspaceTasks]
    );

    const previewTasks = useMemo(() => workspaceTasks.slice(0, 4), [workspaceTasks]);
    const previewRequests = useMemo(
        () => incomingRequests.slice(0, 4),
        [incomingRequests]
    );

    if (loading) {
        return (
            <div className="flex min-h-[450px] flex-col items-center justify-center bg-[#FFFFFF] text-[#4B5563]">
                <Loader2 size={38} className="mb-3 animate-spin text-[#B45309]" />
                <p className="text-sm font-medium">Loading your dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto my-12 max-w-xl rounded-2xl border border-[#991B1B]/30 bg-[#FEF2F2] p-6 text-center text-[#991B1B]">
                <AlertCircle size={28} className="mx-auto mb-2" />
                <p className="mb-3 text-sm font-medium">{error}</p>
                <button
                    type="button"
                    onClick={fetchDashboardData}
                    className="rounded-xl bg-[#991B1B] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D]"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8 bg-[#FFFFFF]  text-[#111827] ">
            {/* Page Header */}
            <div className="border-b border-[#E2E6EC] pb-6">
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                    Student <span className="text-[#B45309]">Dashboard</span>
                </h1>
                <p className="mt-1 text-sm text-[#4B5563]">
                    Welcome back! Here is an overview of your active pitches, tasks, and incoming team requests.
                </p>
            </div>

            {/* 1. Stat Cards Section */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {/* Total Assigned Pitch */}
                <div className="flex items-center justify-between rounded-2xl shadow-md border-t-4 border-[#fe7520] bg-[#FAF8F5] p-5 hover:border-[#92400E]">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                            Assigned Pitches
                        </p>
                        <h3 className="mt-2 text-3xl font-extrabold text-[#111827]">
                            {totalAssignedPitch}
                        </h3>
                    </div>
                    <div className="rounded-xl border border-[#B45309]/25 bg-[#FEF3C7] p-3 text-[#B45309]">
                        <Layers size={24} />
                    </div>
                </div>

                {/* Total Tasks */}
                <div className="flex items-center justify-between rounded-2xl shadow-md border-t-4 border-[#fe7520] bg-[#FAF8F5] p-5 hover:border-[#92400E]">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                            Total Tasks
                        </p>
                        <h3 className="mt-2 text-3xl font-extrabold text-[#111827]">
                            {totalSelfAssignedTask}
                        </h3>
                    </div>
                    <div className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-3 text-[#92400E]">
                        <CheckSquare size={24} />
                    </div>
                </div>

                {/* Total Completed Tasks */}
                <div className="flex items-center justify-between rounded-2xl shadow-md border-t-4 border-[#fe7520] bg-[#FAF8F5] p-5 hover:border-[#92400E]">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                            Completed Tasks
                        </p>
                        <h3 className="mt-2 text-3xl font-extrabold text-[#111827]">
                            {totalCompletedTask}
                        </h3>
                    </div>
                    <div className="rounded-xl border border-[#78350F]/25 bg-[#FEF3C7] p-3 text-[#78350F]">
                        <CheckCircle2 size={24} />
                    </div>
                </div>
            </div>

            {/* 2. Two-Column Split Layout */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Left Side: New Assigned Tasks */}
                <div className="flex flex-col rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#E2E6EC] pb-4">
                        <div className="flex items-center gap-2">
                            <CheckSquare size={18} className="text-[#B45309]" />
                            <h2 className="text-lg font-bold text-[#111827]">
                                New Assigned Tasks
                            </h2>
                        </div>
                        <span className="rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                            {previewTasks.length}
                        </span>
                    </div>

                    <div className="flex-1 space-y-3">
                        {previewTasks.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFFFF] py-12 text-center text-sm text-[#6B7280]">
                                No assigned tasks found.
                            </div>
                        ) : (
                            previewTasks.map((task) => {
                                const done = isTaskCompleted(task);
                                return (
                                    <div
                                        key={task._id || task.id}
                                        className="flex flex-col gap-3 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-4 transition-colors hover:border-[#92400E]"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className="line-clamp-1 text-sm font-semibold text-[#111827]">
                                                {task.title || task.name}
                                            </h4>
                                            <span
                                                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                                    done
                                                        ? 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]'
                                                        : 'border-[#D1D5DB] bg-[#F5F7FA] text-[#4B5563]'
                                                }`}
                                            >
                                                {task.status || 'Pending'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2 text-[11px] text-[#6B7280]">
                                            <span>
                                                Priority:{' '}
                                                <span className="font-semibold capitalize text-[#111827]">
                                                    {task.priority || 'Normal'}
                                                </span>
                                            </span>
                                            <span>
                                                Due:{' '}
                                                {task.dueDate
                                                    ? new Date(
                                                          task.dueDate
                                                      ).toLocaleDateString()
                                                    : 'N/A'}
                                            </span>

                                            <Link
                                                href={`/dashboard/student/my-pitches/${
                                                    task.workspaceId || task._id
                                                }/workspace`}
                                                className="inline-flex items-center gap-1 font-semibold text-[#B45309] transition-colors hover:text-[#92400E]"
                                            >
                                                View <ExternalLink size={12} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Side: Joining Requests at My Created Pitch */}
                <div className="flex flex-col rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#E2E6EC] pb-4">
                        <div className="flex items-center gap-2">
                            <UserPlus size={18} className="text-[#B45309]" />
                            <h2 className="text-lg font-bold text-[#111827]">
                                Pitch Joining Requests
                            </h2>
                        </div>
                        <span className="rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                            {previewRequests.length}
                        </span>
                    </div>

                    <div className="flex-1 space-y-3">
                        {previewRequests.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFFFF] py-12 text-center text-sm text-[#6B7280]">
                                No incoming join requests for your pitches.
                            </div>
                        ) : (
                            previewRequests.map((req) => (
                                <div
                                    key={req.requestId || req._id}
                                    className="flex flex-col gap-3 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-4 transition-colors hover:border-[#92400E]"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h4 className="truncate text-sm font-semibold text-[#111827]">
                                                {req.applicantName ||
                                                    req.userName ||
                                                    req.user?.name ||
                                                    'Unknown Applicant'}
                                            </h4>
                                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#4B5563]">
                                                <Mail
                                                    size={12}
                                                    className="shrink-0 text-[#B45309]"
                                                />{' '}
                                                {req.email ||
                                                    req.applicantEmail ||
                                                    req.user?.email ||
                                                    'No email provided'}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-md border border-[#B45309]/30 bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#92400E]">
                                            {req.status || 'Pending'}
                                        </span>
                                    </div>

                                    <div className="rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5 text-xs text-[#374151]">
                                        <span className="mb-0.5 block font-medium text-[#6B7280]">
                                            Pitch:{' '}
                                            <strong className="text-[#111827]">
                                                {req.pitchTitle || req.pitch?.title}
                                            </strong>
                                        </span>
                                        <p className="line-clamp-2 italic text-[#4B5563]">
                                            &quot;
                                            {req.message ||
                                                'No statement provided.'}
                                            &quot;
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2 text-xs">
                                        <span className="text-[#6B7280]">
                                            Role:{' '}
                                            <strong className="text-[#92400E]">
                                                {req.role || 'Developer'}
                                            </strong>
                                        </span>

                                        <Link
                                            href={`/pitches/${
                                                req.pitchId || req.pitch?._id
                                            }`}
                                            className="inline-flex items-center gap-1 font-semibold text-[#B45309] transition-colors hover:text-[#92400E]"
                                        >
                                            View Pitch <ExternalLink size={12} />
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}