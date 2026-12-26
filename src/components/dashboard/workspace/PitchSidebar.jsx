/* eslint-disable react-hooks/preserve-manual-memoization */
"use client";

import { useMemo } from "react";
import { authClient } from "@/lib/auth-client";
import { Calendar, User2 } from "lucide-react";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
});

function formatDate(dateString) {
    if (!dateString) return "N/A";
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return "N/A";
    return DATE_FORMATTER.format(parsed);
}

export default function PitchSidebar({ pitch, currentUserId }) {
    authClient.useSession();

    const status = pitch?.status || "ACTIVE";
    const currentUserIdStr = currentUserId ? String(currentUserId) : "";
    const members = useMemo(
        () => (Array.isArray(pitch?.members) ? pitch.members : []),
        [pitch?.members]
    );

    const formattedCreatedAt = useMemo(
        () => formatDate(pitch?.createdAt),
        [pitch?.createdAt]
    );
    const formattedExpiresAt = useMemo(
        () => formatDate(pitch?.expiresAt),
        [pitch?.expiresAt]
    );

    return (
        <aside className="space-y-4 text-[#111827]">
            {/* 1. Project Header & Status Card */}
            <div className="space-y-3 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                        Workspace
                    </span>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            status === "ACTIVE"
                                ? "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]"
                                : "border-[#D1D5DB] bg-[#F5F7FA] text-[#4B5563]"
                        }`}
                    >
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                                status === "ACTIVE"
                                    ? "bg-[#B45309]"
                                    : "bg-[#6B7280]"
                            }`}
                        />
                        {status}
                    </span>
                </div>
                <h2 className="truncate text-sm font-bold text-[#111827]">
                    {pitch?.title || "Untitled Project"}
                </h2>
            </div>

            {/* 2. Timeline Card */}
            <div className="space-y-3 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                    <Calendar className="h-4 w-4 text-[#B45309]" /> Timeline
                </h3>
                <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] px-3 py-2">
                        <span className="text-[#4B5563]">Created At</span>
                        <span className="font-semibold text-[#111827]">
                            {formattedCreatedAt}
                        </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] px-3 py-2">
                        <span className="text-[#4B5563]">Expires At</span>
                        <span className="font-semibold text-[#92400E]">
                            {formattedExpiresAt}
                        </span>
                    </div>
                </div>
            </div>

            {/* 3. Team Members Card */}
            <div className="rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                    <User2 className="h-4 w-4 text-[#B45309]" /> Members (
                    {members.length})
                </h3>

                {members.length > 0 ? (
                    <div className="space-y-2.5">
                        {members.map((member, idx) => {
                            const memberUserId =
                                member.userId?._id || member.userId || member._id;
                            const isCurrentUser = Boolean(
                                currentUserIdStr &&
                                    memberUserId &&
                                    String(memberUserId) === currentUserIdStr
                            );

                            return (
                                <div
                                    key={memberUserId || idx}
                                    className="flex items-center space-x-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5 transition-colors hover:border-[#92400E]"
                                >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E6EC] bg-[#FEF3C7] text-xs font-bold text-[#92400E]">
                                        {member.name
                                            ? member.name.charAt(0).toUpperCase()
                                            : "U"}
                                    </div>

                                    <div className="w-full overflow-hidden">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <p className="truncate text-xs font-semibold text-[#111827]">
                                                {member.name || "Team Member"}
                                            </p>

                                            {isCurrentUser && (
                                                <span className="shrink-0 rounded border border-[#B45309]/30 bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                                                    (You)
                                                </span>
                                            )}
                                        </div>

                                        <span className="mt-1 inline-block max-w-full truncate rounded-full border border-[#E2E6EC] bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-medium text-[#4B5563]">
                                            {member.roleInTeam ||
                                                member.role ||
                                                "Member"}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-xs italic text-[#6B7280]">
                        No members assigned yet.
                    </p>
                )}
            </div>
        </aside>
    );
}