"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, FolderGit2, Search } from "lucide-react";
import CreatePitchModal from "@/components/modals/pitchModal/CreatePitchModal";
import PitchCard from "@/components/cards/PitchCard";

export default function MyPitchesClient({ initialPitches, user }) {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Search & Filter States
    const [searchQuery, setSearchQuery] = useState("");
    const [filterTab, setFilterTab] = useState("ALL"); // "ALL" | "MY_PITCH"

    const currentUserId = user?.id || user?._id;
    const pitches = useMemo(
        () => (Array.isArray(initialPitches) ? initialPitches : []),
        [initialPitches]
    );

    const handleUpdate = useCallback(() => {
        router.refresh();
    }, [router]);

    const myPitchCount = useMemo(() => {
        if (!currentUserId) return 0;
        const userIdStr = currentUserId.toString();
        return pitches.filter(
            (pitch) => pitch.createdBy?.toString() === userIdStr
        ).length;
    }, [pitches, currentUserId]);

    // Real-time Search and Filter Logic
    const filteredPitches = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const userIdStr = currentUserId?.toString();

        return pitches.filter((pitch) => {
            const isOwner = userIdStr
                ? pitch.createdBy?.toString() === userIdStr
                : false;

            if (filterTab === "MY_PITCH" && !isOwner) {
                return false;
            }

            if (query) {
                const titleMatch = pitch.title?.toLowerCase().includes(query);
                const descMatch = pitch.description?.toLowerCase().includes(query);
                const skillMatch = Array.isArray(pitch.requiredSkills)
                    ? pitch.requiredSkills.some((s) =>
                        s?.toLowerCase().includes(query)
                    )
                    : false;

                return Boolean(titleMatch || descMatch || skillMatch);
            }

            return true;
        });
    }, [pitches, filterTab, searchQuery, currentUserId]);

    return (
        <div className="mx-auto max-w-8xl space-y-8 bg-[#FFFFFF] text-[#111827]">
            {/* Page Header */}
            <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 sm:flex-row sm:items-center">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 "
                />
                <div className="pt-1">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                            <FolderGit2 className="h-5 w-5" />
                        </span>
                        My Project <span className="text-[#B45309]">Pitches</span>
                    </h1>
                    <p className="mt-1.5 text-xs text-[#4B5563] sm:text-sm">
                        Manage proposals, review join requests, and lock your team for private workspaces.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="mt-1 flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                >
                    <Plus className="h-4 w-4" /> Create Pitch
                </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-4 sm:flex-row">
                {/* Filter Tabs */}
                <div className="flex w-full items-center gap-1.5 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-1 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => setFilterTab("ALL")}
                        className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${filterTab === "ALL"
                                ? "bg-[#B45309] text-[#FFFFFF]"
                                : "text-[#4B5563] hover:bg-[#FAF8F5] hover:text-[#111827]"
                            }`}
                    >
                        All ({pitches.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterTab("MY_PITCH")}
                        className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${filterTab === "MY_PITCH"
                                ? "bg-[#B45309] text-[#FFFFFF]"
                                : "text-[#4B5563] hover:bg-[#FAF8F5] hover:text-[#111827]"
                            }`}
                    >
                        My Pitch ({myPitchCount})
                    </button>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                        type="text"
                        placeholder="Search pitches or skills..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2 pl-9 pr-4 text-xs text-[#111827] outline-none transition-colors placeholder:text-[#9CA3AF] focus:border-[#B45309]"
                    />
                </div>
            </div>

            {/* Pitch Grid */}
            {filteredPitches.length === 0 ? (
                <div className="mx-auto  rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                        <FolderGit2 className="h-6 w-6" />
                    </div>
                    <h3 className="mb-1 text-base font-bold text-[#111827]">
                        No Pitches Found
                    </h3>
                    <p className="mb-6 text-xs text-[#4B5563]">
                        {searchQuery || filterTab !== "ALL"
                            ? "No pitches match your filter criteria."
                            : "Create your first pitch to form teams and request supervisors."}
                    </p>
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        + Create First Pitch
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPitches.map((pitch) => (
                        <PitchCard
                            key={pitch._id || pitch.id}
                            pitch={pitch}
                            onUpdate={handleUpdate}
                            currentUserId={currentUserId}
                            currentUserRole={user?.role}
                        />
                    ))}
                </div>
            )}

            {isModalOpen && (
                <CreatePitchModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onPitchCreated={handleUpdate}
                    user={user}
                />
            )}
        </div>
    );
}