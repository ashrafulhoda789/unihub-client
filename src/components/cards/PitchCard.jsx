/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Users,
    ShieldCheck,
    ArrowRight,
    Lock,
    Clock,
    UserPlus,
    ShieldAlert,
    Crown,
    AlertTriangle,
    Loader2,
} from "lucide-react";
import { finalizePitchTeam } from "@/lib/action/createPitch";

export default function PitchCard({
    pitch,
    onUpdate,
    currentUserId,
    currentUserRole,
}) {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const isOwner = pitch.createdBy?.toString() === currentUserId?.toString();
    const isTeacher = currentUserRole?.toLowerCase() === "faculty";

    const workspaceUrl = isTeacher
        ? `/dashboard/faculty/my-pitches/${pitch.workspaceId || pitch._id}/workspace`
        : `/dashboard/student/my-pitches/${pitch.workspaceId || pitch._id}/workspace`;

    const handleCardClick = () => {
        const baseDashboard = isTeacher
            ? "/dashboard/faculty/my-pitches"
            : "/dashboard/student/my-pitches";
        router.push(`${baseDashboard}/${pitch._id}`);
    };

    const handleCardKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardClick();
        }
    };

    const openModal = (e) => {
        e.stopPropagation();
        setIsModalOpen(true);
    };

    const closeModal = (e) => {
        if (e) e.stopPropagation();
        setIsModalOpen(false);
    };

    const handleConfirmFinalize = async (e) => {
        e.stopPropagation();
        setIsLoading(true);

        try {
            const res = await finalizePitchTeam(pitch._id);
            if (res?.success) {
                onUpdate?.();
                setIsModalOpen(false);
            }
        } catch (err) {
            console.error("Error finalizing pitch team:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const pendingRequestsCount =
        pitch.joinRequests?.filter((r) => r.status === "PENDING").length || 0;

    return (
        <>
            <article
                role="button"
                tabIndex={0}
                onClick={handleCardClick}
                onKeyDown={handleCardKeyDown}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl shadow-sm border-t-4 border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827] transition-colors hover:border-[#92400E] focus:outline-none focus:border-[#B45309]"
            >
                <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-1 ${
                        pitch.isFinalized ? "" : ""
                    }`}
                />

                <div className="pt-1">
                    {/* Category & Badges */}
                    <div className="mb-3 flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E]">
                                {pitch.category}
                            </span>

                            {/* OWN BADGE */}
                            {isOwner && (
                                <span className="inline-flex items-center gap-1 rounded-md border border-[#B45309]/40 bg-[#FAF8F5] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#78350F]">
                                    <Crown className="h-3 w-3 text-[#B45309]" /> OWN
                                </span>
                            )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                            {pendingRequestsCount > 0 && (
                                <span
                                    title={`${pendingRequestsCount} pending join request(s)`}
                                    className="inline-flex items-center gap-1 rounded-md border border-[#B45309]/30 bg-[#FEF3C7] px-2 py-1 text-xs font-bold text-[#92400E]"
                                >
                                    <UserPlus className="h-3.5 w-3.5" />
                                    <span>{pendingRequestsCount}</span>
                                </span>
                            )}

                            {pitch.isFinalized ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-[#78350F]/30 bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#78350F]">
                                    <Lock className="h-3 w-3" /> ACTIVE
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-md border border-[#D1D5DB] bg-[#F5F7FA] px-2.5 py-1 text-xs font-semibold text-[#4B5563]">
                                    <Clock className="h-3 w-3" /> {pitch.status}
                                </span>
                            )}
                        </div>
                    </div>

                    <h3 className="mb-2 text-lg font-bold tracking-tight text-[#111827] transition-colors group-hover:text-[#B45309]">
                        {pitch.title}
                    </h3>
                    <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-[#4B5563]">
                        {pitch.description}
                    </p>

                    {/* Required Skills */}
                    <div className="mb-5 flex flex-wrap gap-1.5">
                        {pitch.requiredSkills?.map((skill, idx) => (
                            <span
                                key={idx}
                                className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2 py-0.5 text-[10px] font-medium text-[#374151]"
                            >
                                {skill}
                            </span>
                        ))}
                    </div>

                    {/* Supervisor Status */}
                    <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5 text-xs">
                        <span className="flex items-center gap-1.5 font-medium text-[#4B5563]">
                            <ShieldAlert className="h-3.5 w-3.5 text-[#B45309]" /> Supervisor:
                        </span>
                        <span
                            className={`font-semibold ${
                                pitch.supervisionStatus === "ACCEPTED"
                                    ? "text-[#92400E]"
                                    : "text-[#4B5563]"
                            }`}
                        >
                            {pitch.supervisionStatus}
                        </span>
                    </div>

                    {/* Team Members */}
                    <div className="mb-4">
                        <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                            <Users className="h-3.5 w-3.5 text-[#B45309]" /> Members (
                            {pitch.members?.length || 1})
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                            {pitch.members?.map((m, idx) => (
                                <span
                                    key={idx}
                                    className="rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#374151]"
                                >
                                    {m.roleInTeam}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-[#E2E6EC] pt-4">
                    {pitch.isFinalized ? (
                        <Link
                            href={workspaceUrl}
                            onClick={(e) => e.stopPropagation()}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                        >
                            Enter Agile Workspace <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={openModal}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] py-2.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7] hover:text-[#92400E]"
                        >
                            <ShieldCheck className="h-4 w-4 text-[#B45309]" /> Finalize Team &amp; Lock
                        </button>
                    )}
                </div>
            </article>

            {/* Finalize Confirmation Modal */}
            {isModalOpen && (
                <div
                    onClick={closeModal}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-[#D97706]"
                        />

                        <div className="mb-4 flex items-center gap-3 pt-1">
                            <div className="rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] p-3 text-[#B45309]">
                                <AlertTriangle className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#111827]">
                                    Finalize Team Confirmation
                                </h3>
                                <p className="text-xs text-[#4B5563]">
                                    Are you sure you want to proceed?
                                </p>
                            </div>
                        </div>

                        <div className="mb-6 space-y-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4">
                            <p className="flex items-center gap-2 text-xs text-[#374151]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
                                Locks member recruitment for this project.
                            </p>
                            <p className="flex items-center gap-2 text-xs text-[#374151]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
                                Marks project status as{" "}
                                <strong className="text-[#92400E]">ACTIVE</strong>.
                            </p>
                            <p className="flex items-center gap-2 text-xs text-[#374151]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
                                Creates your dedicated Private Agile Workspace.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={isLoading}
                                className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmFinalize}
                                disabled={isLoading}
                                className="flex items-center gap-2 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" /> Finalizing...
                                    </>
                                ) : (
                                    "Confirm & Finalize"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}