"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Edit2,
    Save,
    X,
    FolderGit2,
    Users,
    Clock,
    Trash2,
    UserPlus,
    Check,
    Loader2,
    AlertTriangle,
    UserMinus,
    ShieldCheck,
    Lock,
    ExternalLink,
} from "lucide-react";
import Link from "next/link";
import {
    deletePitch,
    handleJoinRequestAction,
    updatePitch,
} from "@/lib/action/createPitch";
import DeletePitchModal from "@/components/modals/pitchModal/DeletePitchModal";
import { useSession } from "@/lib/auth-client";
import { acceptJoinRequest, deleteTeamMember } from "@/lib/action/joinRequest";
import { assignSupervisor } from "@/lib/action/assignSupervisor";
import ConfirmModal from "@/components/modals/pitchModal/SuperVisorChangeConfirmModal";

function extractId(val) {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") return String(val._id || val.id || "");
    return String(val);
}

function getApplicantProfileId(req) {
    return extractId(
        req?.userId || req?.applicantId || req?.requesterId || req?.user
    );
}

function getRequestBadgeStyle(status) {
    switch (status) {
        case "ACCEPTED":
            return "border border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]";
        case "REJECTED":
            return "border border-[#E2E6EC] bg-[#FEF2F2] text-[#991B1B]";
        default:
            return "border border-[#D1D5DB] bg-[#F5F7FA] text-[#4B5563]";
    }
}

export default function PitchDetailClient({ initialPitch }) {
    const router = useRouter();
    const { data: session } = useSession();
    const currentUserId = extractId(session?.user?.id || session?.user?._id);

    const [pitch, setPitch] = useState(initialPitch);
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showSupervisorPicker, setShowSupervisorPicker] = useState(false);
    const [finalizing, setFinalizing] = useState(false);

    const [memberToDelete, setMemberToDelete] = useState(null);
    const [deletingMember, setDeletingMember] = useState(false);

    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: "",
        message: "",
        onConfirm: () => { },
        isDanger: false,
        confirmText: "Confirm",
    });

    const closeModal = () => {
        setModalConfig((prev) => ({ ...prev, isOpen: false }));
    };

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [activeTab, setActiveTab] = useState("PENDING");

    const [formData, setFormData] = useState({
        title: pitch?.title || "",
        category: pitch?.category || "",
        description: pitch?.description || "",
        requiredSkills: Array.isArray(pitch?.requiredSkills)
            ? pitch.requiredSkills.join(", ")
            : pitch?.requiredSkills || "",
    });

    const members = pitch?.members || [];
    const supervisorId = extractId(pitch?.supervisorId);
    const creatorId = extractId(pitch?.createdBy);
    const isFinalized = Boolean(pitch?.isFinalized);

    const supervisionStatus = pitch?.supervisionStatus;
    const supervisorDetails = pitch?.supervisorDetails;

    const assignedSupervisor = useMemo(() => {
        if (supervisionStatus !== "ASSIGNED") return null;

        const foundMember = members.find(
            (m) =>
                m.roleInTeam === "Supervisor" ||
                m.role === "Supervisor" ||
                (supervisorId && extractId(m.userId || m._id) === supervisorId)
        );
        if (foundMember) return foundMember;

        if (supervisorDetails?.name || supervisorDetails?.email) {
            return {
                userId: supervisorId,
                name: supervisorDetails.name,
                email: supervisorDetails.email,
                roleInTeam: "Supervisor",
            };
        }

        return null;
    }, [supervisionStatus, supervisorDetails, members, supervisorId]);

    const canFinalize = useMemo(() => {
        if (!currentUserId) return false;
        if (creatorId && creatorId === currentUserId) return true;
        if (supervisorId && supervisorId === currentUserId) return true;
        return members.some(
            (m) =>
                extractId(m.userId || m._id) === currentUserId &&
                (m.roleInTeam === "Supervisor" || m.role === "Supervisor")
        );
    }, [currentUserId, creatorId, supervisorId, members]);

    const supervisorCandidates = useMemo(() => {
        const map = new Map();

        for (const m of members) {
            const uid = extractId(m.userId || m._id);
            if (!uid) continue;
            map.set(uid, {
                userId: uid,
                name: m.name || m.userId?.name || "Team Member",
                email: m.email || m.userId?.email || "No email available",
                roleLabel: m.roleInTeam || m.role || "Member",
                source: "Team Member",
            });
        }

        for (const req of pitch?.joinRequests || []) {
            const isSupervisorReq =
                String(req?.role || "").toLowerCase().includes("supervisor") ||
                String(req?.role || "").toLowerCase().includes("faculty");
            if (!isSupervisorReq) continue;
            const uid = getApplicantProfileId(req);
            if (!uid || map.has(uid)) continue;
            map.set(uid, {
                userId: uid,
                name: req.applicantName || "Applicant",
                email: req.applicantEmail || "No email available",
                roleLabel: req.role || "Supervisor Applicant",
                source: "Join Request",
            });
        }

        return Array.from(map.values());
    }, [members, pitch?.joinRequests]);

    const showErrorModal = (msg) => {
        setModalConfig({
            isOpen: true,
            title: "Error",
            message: msg,
            isDanger: true,
            confirmText: "OK",
            onConfirm: () => closeModal(),
        });
    };

    const startEditing = () => {
        setFormData({
            title: pitch?.title || "",
            category: pitch?.category || "",
            description: pitch?.description || "",
            requiredSkills: Array.isArray(pitch?.requiredSkills)
                ? pitch.requiredSkills.join(", ")
                : pitch?.requiredSkills || "",
        });
        setIsEditing(true);
    };

    const isPitchOwner = useMemo(() => {
        if (!currentUserId || !creatorId) return false;
        return currentUserId === creatorId;
    }, [currentUserId, creatorId]);

    const handleSave = async () => {
        setLoading(true);
        setErrorMessage("");

        if (!isPitchOwner) {
            setErrorMessage("Only the pitch owner can edit this pitch.");
            setLoading(false);
            return;
        }

        try {
            const payload = {
                ...formData,
                requiredSkills: formData.requiredSkills
                    ? formData.requiredSkills
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    : [],
            };
            const res = await updatePitch(pitch._id, payload);
            if (res?.success) {
                setPitch((prev) => ({ ...prev, ...payload }));
                setIsEditing(false);
                router.refresh();
            }
        } catch (error) {
            console.error("Failed to update pitch", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeletePitch = async () => {
        setDeleting(true);
        try {
            const res = await deletePitch(pitch._id);
            if (res?.success) {
                router.push("/dashboard/faculty/my-pitches");
                router.refresh();
            }
        } catch (error) {
            console.error("Failed to delete pitch", error);
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    const handleFinalizeWorkspace = () => {
        if (!canFinalize) {
            showErrorModal(
                "Only the pitch creator/lead or assigned supervisor can finalize and lock the workspace."
            );
            return;
        }

        setModalConfig({
            isOpen: true,
            title: "Finalize & Lock Workspace",
            message:
                "This will lock recruitment and create/activate the team workspace. Continue?",
            isDanger: false,
            confirmText: "Finalize & Lock",
            onConfirm: async () => {
                closeModal();
                setFinalizing(true);
                setErrorMessage("");
                try {
                    const res = await fetch(`/api/pitches/${pitch._id}/finalize`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                    });
                    const data = await res.json().catch(() => ({}));
                    if (res.ok && data?.success) {
                        setPitch((prev) => ({
                            ...prev,
                            isFinalized: true,
                            status: "ACTIVE",
                            workspaceId: data.workspaceId || prev.workspaceId,
                        }));
                        router.refresh();
                    } else {
                        showErrorModal(
                            data?.error || data?.message || "Failed to finalize pitch."
                        );
                    }
                } catch (err) {
                    console.error("Finalize error:", err);
                    showErrorModal("Unexpected error while finalizing workspace.");
                } finally {
                    setFinalizing(false);
                }
            },
        });
    };

    const handleConfirmRemoveMember = async () => {
        if (!memberToDelete) return;
        setErrorMessage("");

        const targetUserId = extractId(
            memberToDelete.userId || memberToDelete._id
        );

        if (currentUserId && currentUserId === targetUserId) {
            setErrorMessage("You cannot remove yourself from the team.");
            return;
        }

        try {
            setDeletingMember(true);
            const res = await deleteTeamMember(pitch._id, targetUserId);

            if (res?.success) {
                setPitch((prev) => ({
                    ...prev,
                    members: (prev.members || []).filter(
                        (m) => extractId(m.userId || m._id) !== targetUserId
                    ),
                }));
                router.refresh();
                setMemberToDelete(null);
            }
        } catch (error) {
            console.error("Failed to remove team member", error);
        } finally {
            setDeletingMember(false);
        }
    };

    const handleAcceptRequest = async (requestId) => {
        setActionLoadingId(requestId);
        setErrorMessage("");
        try {
            const res = await acceptJoinRequest(pitch._id, requestId);
            if (res?.success) {
                setPitch((prev) => {
                    const updatedRequests = (prev.joinRequests || []).map((r) =>
                        r._id?.toString() === requestId
                            ? { ...r, status: "ACCEPTED" }
                            : r
                    );
                    const newMember = res.member || {
                        userId: requestId,
                        name: "New Member",
                        email: "N/A",
                        roleInTeam: "Member",
                    };
                    return {
                        ...prev,
                        joinRequests: updatedRequests,
                        members: [...(prev.members || []), newMember],
                    };
                });
                router.refresh();
            }
        } catch (error) {
            console.error("Failed to accept request", error);
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleRejectOrDeleteRequest = async (requestId) => {
        setActionLoadingId(requestId);
        setErrorMessage("");
        try {
            const res = await handleJoinRequestAction(pitch._id, {
                requestId,
                action: "REJECTED",
            });

            if (res?.success) {
                setPitch((prev) => ({
                    ...prev,
                    joinRequests: (prev.joinRequests || []).map((r) =>
                        r._id?.toString() === requestId
                            ? { ...r, status: "REJECTED" }
                            : r
                    ),
                }));
                router.refresh();
            }
        } catch (error) {
            console.error("Failed to reject request", error);
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleChangeSupervisor = () => {
        setModalConfig({
            isOpen: true,
            title: "Change Supervisor",
            message: "Are you sure you want to unassign the current supervisor?",
            isDanger: true,
            confirmText: "Yes, Unassign",
            onConfirm: async () => {
                closeModal();
                try {
                    const res = await assignSupervisor(pitch?._id, {
                        supervisorId: null,
                    });
                    if (res?.success) {
                        setPitch((prev) => ({
                            ...prev,
                            supervisionStatus: "UNASSIGNED",
                            supervisorId: null,
                            supervisorDetails: null,
                        }));
                        setShowSupervisorPicker(true);
                        router.refresh();
                    } else {
                        showErrorModal(
                            res?.message || res?.error || "Failed to unassign supervisor"
                        );
                    }
                } catch (error) {
                    console.error("Error changing supervisor:", error);
                    showErrorModal("An unexpected error occurred.");
                }
            },
        });
    };

    const handleAssignSupervisor = (candidate) => {
        const pitchId = pitch?._id;
        const candidateUserId = extractId(candidate?.userId || candidate?._id);

        if (!pitchId || !candidateUserId) {
            showErrorModal("Pitch ID or Supervisor ID missing!");
            return;
        }

        setModalConfig({
            isOpen: true,
            title: "Assign Supervisor",
            message: `Are you sure you want to assign ${candidate.name} as the Supervisor?`,
            isDanger: false,
            confirmText: "Assign",
            onConfirm: async () => {
                closeModal();
                try {
                    const supervisorData = {
                        supervisorId: candidateUserId,
                        name: candidate.name,
                        email: candidate.email,
                    };

                    const res = await assignSupervisor(pitchId, supervisorData);

                    if (res?.success) {
                        setPitch((prev) => {
                            const existsInMembers = (prev.members || []).some(
                                (m) => extractId(m.userId || m._id) === candidateUserId
                            );
                            const updatedMembers = existsInMembers
                                ? (prev.members || []).map((m) =>
                                    extractId(m.userId || m._id) === candidateUserId
                                        ? { ...m, roleInTeam: "Supervisor" }
                                        : m
                                )
                                : [
                                    ...(prev.members || []),
                                    {
                                        userId: candidateUserId,
                                        name: candidate.name,
                                        email: candidate.email,
                                        roleInTeam: "Supervisor",
                                    },
                                ];

                            return {
                                ...prev,
                                supervisionStatus: "ASSIGNED",
                                supervisorId: candidateUserId,
                                supervisorDetails: {
                                    name: candidate.name,
                                    email: candidate.email,
                                },
                                members: updatedMembers,
                            };
                        });
                        setShowSupervisorPicker(false);
                        router.refresh();
                    } else {
                        showErrorModal(
                            res?.message || res?.error || "Failed to assign supervisor"
                        );
                    }
                } catch (error) {
                    console.error("Error assigning supervisor:", error);
                    showErrorModal("An unexpected error occurred.");
                }
            },
        });
    };

    const { counts, filteredRequests } = useMemo(() => {
        const requests = pitch?.joinRequests || [];
        const summary = {
            PENDING: 0,
            ACCEPTED: 0,
            REJECTED: 0,
            ALL: requests.length,
        };

        for (const req of requests) {
            if (req.status === "PENDING") summary.PENDING += 1;
            else if (req.status === "ACCEPTED") summary.ACCEPTED += 1;
            else if (req.status === "REJECTED") summary.REJECTED += 1;
        }

        const filtered =
            activeTab === "ALL"
                ? requests
                : requests.filter((req) => req.status === activeTab);

        return { counts: summary, filteredRequests: filtered };
    }, [pitch?.joinRequests, activeTab]);

    const requestTabs = [
        { key: "PENDING", label: `Pending (${counts.PENDING})` },
        { key: "ACCEPTED", label: `Accepted (${counts.ACCEPTED})` },
        { key: "REJECTED", label: `Rejected (${counts.REJECTED})` },
        { key: "ALL", label: `All (${counts.ALL})` },
    ];

    const supervisorProfileId = assignedSupervisor
        ? extractId(assignedSupervisor.userId || assignedSupervisor._id || supervisorId)
        : "";

    return (
        <div className="min-h-screen bg-[#FFFFFF] text-[#111827]">
            <div className="mx-auto max-w-350 space-y-6">
                {/* Top Navigation & Action Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] px-5 py-4">
                    <Link
                        href="/dashboard/faculty/my-pitches"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B5563] transition-colors hover:text-[#111827]"
                    >
                        <ArrowLeft className="h-4 w-4 text-[#B45309]" />
                        Back to My Pitches
                    </Link>

                    <div className="flex flex-wrap items-center gap-3">
                        {isFinalized && pitch?.workspaceId && (
                            <Link
                                href={`/dashboard/faculty/my-pitches/${pitch.workspaceId}/workspace`}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A]"
                            >
                                Open Workspace <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                        )}

                        {canFinalize && !isFinalized && (
                            <button
                                type="button"
                                onClick={handleFinalizeWorkspace}
                                disabled={finalizing}
                                className="flex items-center gap-2 rounded-xl bg-[#78350F] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#451A03] disabled:opacity-50"
                            >
                                {finalizing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Lock className="h-4 w-4" />
                                )}
                                Finalize & Lock
                            </button>
                        )}

                        {isPitchOwner && isEditing ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(false)}
                                    className="flex items-center gap-2 rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F5F7FA]"
                                >
                                    <X className="h-4 w-4" /> Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={loading}
                                    className="flex items-center gap-2 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                                >
                                    {loading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    Save Changes
                                </button>
                            </>
                        ) : isPitchOwner ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(true)}
                                    className="flex items-center gap-2 rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] px-4 py-2 text-sm font-semibold text-[#991B1B] transition-colors hover:border-[#991B1B]/40"
                                >
                                    <Trash2 className="h-4 w-4" /> Delete
                                </button>
                                <button
                                    type="button"
                                    onClick={startEditing}
                                    className="flex items-center gap-2 rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/60"
                                >
                                    <Edit2 className="h-4 w-4 text-[#B45309]" /> Edit Pitch
                                </button>
                            </>
                        ) : null}
                    </div>
                </div>

                {errorMessage && (
                    <div className="flex items-center justify-between rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setErrorMessage("")}
                            aria-label="Dismiss error"
                            className="rounded-lg p-1 hover:bg-[#FFFFFF]/60"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Pitch Details Box */}
                <section className="relative space-y-6 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 md:p-8">
                    {isEditing ? (
                        <div className="space-y-4 pt-1">
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Category
                                </label>
                                <input
                                    type="text"
                                    value={formData.category}
                                    onChange={(e) =>
                                        setFormData({ ...formData, category: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Description
                                </label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            description: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Required Skills (Comma separated)
                                </label>
                                <input
                                    type="text"
                                    value={formData.requiredSkills}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            requiredSkills: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 pt-1">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-3.5 py-1 text-xs font-semibold text-[#92400E]">
                                    {pitch?.category || "Web Dev"}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#78350F]">
                                    <Clock className="h-3.5 w-3.5 text-[#B45309]" />{" "}
                                    {pitch?.status || "MATCHING"}
                                </span>
                                {isFinalized && (
                                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#78350F]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#78350F]">
                                        <Lock className="h-3.5 w-3.5" /> LOCKED
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] text-[#B45309]">
                                    <FolderGit2 className="h-6 w-6" />
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight text-[#111827] md:text-3xl">
                                    {pitch?.title || "UniHub - academic ecosystem"}
                                </h1>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-sm font-bold text-[#111827]">
                                    Project Description
                                </h2>
                                <div className="rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4 text-sm leading-relaxed text-[#374151]">
                                    {pitch?.description ||
                                        "An academic collaboration and ecosystem with resource library."}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-sm font-bold text-[#111827]">
                                    Required Skills
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {Array.isArray(pitch?.requiredSkills) &&
                                        pitch.requiredSkills.length > 0 ? (
                                        pitch.requiredSkills.map((skill, index) => (
                                            <span
                                                key={index}
                                                className="rounded-lg border border-[#E2E6EC] bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#374151]"
                                            >
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-xs text-[#6B7280]">
                                            No specific skills listed.
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* Grid Layout: Team Members + Supervisor Status */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Team Members Card */}
                    <section className="relative space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4 sm:p-6">
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-[#B45309]"
                        />

                        <div className="flex items-center justify-between pt-1">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#111827]">
                                <Users className="h-5 w-5 shrink-0 text-[#B45309]" />
                                Team Members
                            </h2>
                            <span className="rounded-full border border-[#E2E6EC] bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                                {members.length} Enrolled
                            </span>
                        </div>

                        {members.length > 0 ? (
                            <div className="space-y-3">
                                {members.map((member, i) => {
                                    const memberUserId = extractId(
                                        member.userId || member._id
                                    );
                                    const shortId = memberUserId
                                        ? memberUserId.slice(-4)
                                        : `${i + 1}`;
                                    const isCurrentSupervisor =
                                        pitch?.supervisionStatus === "ASSIGNED" &&
                                        supervisorId &&
                                        memberUserId === supervisorId;

                                    return (
                                        <div
                                            key={memberUserId || i}
                                            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3.5 transition-colors hover:border-[#92400E] sm:flex-row sm:items-center"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E6EC] bg-[#FEF3C7] text-xs font-bold text-[#92400E]">
                                                    M{i + 1}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate text-sm font-bold text-[#111827]">
                                                            {member.name ||
                                                                member.userId?.name ||
                                                                `Member (${shortId})`}
                                                        </span>
                                                        {memberUserId && (
                                                            <Link
                                                                href={`/profile/${memberUserId}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-[#B45309] hover:underline"
                                                                title="View public profile"
                                                            >
                                                                Profile
                                                                <ExternalLink className="h-3 w-3" />
                                                            </Link>
                                                        )}
                                                    </div>
                                                    <div className="truncate font-mono text-xs text-[#4B5563]">
                                                        {member.email ||
                                                            member.userId?.email ||
                                                            "No email available"}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#E2E6EC] pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
                                                <span className="rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#374151]">
                                                    {member.role ||
                                                        member.roleInTeam ||
                                                        "Member"}
                                                </span>

                                                {!isCurrentSupervisor && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleAssignSupervisor({
                                                                userId: memberUserId,
                                                                name:
                                                                    member.name ||
                                                                    `Member (${shortId})`,
                                                                email:
                                                                    member.email ||
                                                                    "No email available",
                                                            })
                                                        }
                                                        className="rounded-lg border border-[#B45309]/40 bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
                                                    >
                                                        Make Supervisor
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setMemberToDelete(member)}
                                                    className="ml-auto rounded-lg p-1.5 text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B] sm:ml-0"
                                                    title="Remove Member"
                                                >
                                                    <UserMinus className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="py-4 text-center text-xs italic text-[#6B7280]">
                                No members added yet.
                            </p>
                        )}
                    </section>

                    {/* Supervisor Status Card */}
                    <section className="relative overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6">
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                        />

                        <div className="mb-4 flex items-center justify-between gap-3 pt-1">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] p-3 text-[#B45309]">
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                        Supervisor Status
                                    </p>
                                    <h2 className="text-xl font-bold text-[#111827]">
                                        {pitch?.supervisionStatus || "UNASSIGNED"}
                                    </h2>
                                </div>
                            </div>

                            {pitch?.supervisionStatus !== "ASSIGNED" && (
                                <button
                                    type="button"
                                    onClick={() => setShowSupervisorPicker((prev) => !prev)}
                                    className="rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                                >
                                    {showSupervisorPicker ? "Close" : "Select Supervisor"}
                                </button>
                            )}
                        </div>

                        {assignedSupervisor && (
                            <div className="mt-4 border-t border-[#E2E6EC] pt-4">
                                <div className="mb-2.5 flex items-center justify-between">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                                        Assigned Supervisor
                                    </span>

                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                                            Active
                                        </span>

                                        <button
                                            type="button"
                                            onClick={handleChangeSupervisor}
                                            className="text-xs font-semibold text-[#B45309] hover:text-[#92400E] hover:underline"
                                        >
                                            Change
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-sm font-bold text-[#92400E]">
                                            {assignedSupervisor.name
                                                ? assignedSupervisor.name.charAt(0).toUpperCase()
                                                : "S"}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-bold text-[#111827]">
                                                {assignedSupervisor.name || "N/A"}
                                            </h3>
                                            <p className="mt-0.5 truncate font-mono text-xs text-[#4B5563]">
                                                {assignedSupervisor.email || "No email available"}
                                            </p>
                                        </div>
                                    </div>

                                    {supervisorProfileId && (
                                        <Link
                                            href={`/profile/${supervisorProfileId}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D1D5DB] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B45309] hover:text-[#92400E]"
                                        >
                                            Profile <ExternalLink className="h-3 w-3" />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        {pitch?.supervisionStatus !== "ASSIGNED" && (
                            <div className="mt-3 space-y-2">
                                <p className="text-xs text-[#6B7280]">
                                    No supervisor assigned yet. Select from existing team
                                    members or supervisor applicants.
                                </p>

                                {showSupervisorPicker && (
                                    <div className="space-y-2 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-3">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                                            Choose Supervisor
                                        </p>
                                        {supervisorCandidates.length > 0 ? (
                                            supervisorCandidates.map((cand) => (
                                                <div
                                                    key={cand.userId}
                                                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E6EC] bg-[#FAF8F5] px-3 py-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-bold text-[#111827]">
                                                            {cand.name}
                                                        </p>
                                                        <p className="truncate text-[11px] text-[#4B5563]">
                                                            {cand.roleLabel} • {cand.source}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAssignSupervisor(cand)}
                                                        className="shrink-0 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#92400E]"
                                                    >
                                                        Assign
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-[#6B7280]">
                                                No members or supervisor applicants available.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                </div>

                {/* Peer Join Requests Section */}
                <section className="relative space-y-6 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 md:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <h2 className="flex items-center gap-2 text-base font-bold text-[#111827]">
                            <UserPlus className="h-5 w-5 text-[#B45309]" />
                            Peer Join Requests
                        </h2>

                        <div className="flex flex-wrap rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-1 text-xs font-semibold">
                            {requestTabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`rounded-lg px-3 py-1.5 transition-colors ${activeTab === tab.key
                                        ? "bg-[#B45309] font-bold text-[#FFFFFF]"
                                        : "text-[#4B5563] hover:text-[#111827]"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredRequests.length > 0 ? (
                        <div className="space-y-3">
                            {filteredRequests.map((req) => {
                                const reqId = req._id?.toString() || req._id;
                                const applicantProfileId = getApplicantProfileId(req);
                                const isReqLoading = actionLoadingId === reqId;

                                return (
                                    <div
                                        key={reqId}
                                        className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4 md:flex-row md:items-center"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span className="text-sm font-bold text-[#111827]">
                                                    {req.applicantName || "Unknown Applicant"}
                                                </span>
                                                <span
                                                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${getRequestBadgeStyle(req.status)}`}
                                                >
                                                    {req.status}
                                                </span>
                                                {applicantProfileId && (
                                                    <Link
                                                        href={`/profile/${applicantProfileId}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 rounded-md border border-[#B45309]/30 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
                                                    >
                                                        View Profile
                                                        <ExternalLink className="h-3 w-3" />
                                                    </Link>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563]">
                                                <span>{req.applicantEmail}</span>
                                                <span>•</span>
                                                <span className="font-semibold text-[#111827]">
                                                    Role: {req.role}
                                                </span>
                                            </div>

                                            {req.message && (
                                                <p className="pt-1 text-xs italic text-[#4B5563]">
                                                    {req.message}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {req.status === "PENDING" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={isReqLoading}
                                                        onClick={() => handleAcceptRequest(reqId)}
                                                        className="flex items-center gap-1 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                                                    >
                                                        {isReqLoading ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <Check className="h-3.5 w-3.5" />
                                                        )}
                                                        Accept
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={isReqLoading}
                                                        onClick={() =>
                                                            handleRejectOrDeleteRequest(reqId)
                                                        }
                                                        className="flex items-center gap-1 rounded-lg border border-[#E2E6EC] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:border-[#991B1B]/40 disabled:opacity-50"
                                                    >
                                                        <X className="h-3.5 w-3.5" /> Reject
                                                    </button>
                                                </>
                                            )}

                                            {req.status !== "PENDING" && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRejectOrDeleteRequest(reqId)
                                                    }
                                                    className="rounded-lg p-1.5 text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                                                    title="Delete Request"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center space-y-3 rounded-xl border border-dashed border-[#D1D5DB] bg-[#FAF8F5] py-12 text-center">
                            <UserPlus className="h-8 w-8 text-[#9CA3AF]" />
                            <p className="text-xs font-medium text-[#4B5563]">
                                No join requests in this filter view.
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {showDeleteModal && (
                <DeletePitchModal
                    isOpen={showDeleteModal}
                    onClose={() => setShowDeleteModal(false)}
                    onConfirm={handleDeletePitch}
                    loading={deleting}
                />
            )}

            <ConfirmModal
                isOpen={modalConfig.isOpen}
                onClose={closeModal}
                onConfirm={modalConfig.onConfirm}
                title={modalConfig.title}
                message={modalConfig.message}
                confirmText={modalConfig.confirmText}
                isDanger={modalConfig.isDanger}
            />

            {memberToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4">
                    <div className="relative w-full max-w-md space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]">
                        <h3 className="flex items-center gap-2 pt-1 text-base font-bold text-[#111827]">
                            <AlertTriangle className="h-5 w-5 text-[#991B1B]" /> Remove
                            Team Member
                        </h3>
                        <p className="text-xs leading-relaxed text-[#4B5563]">
                            Are you sure you want to remove{" "}
                            <span className="font-semibold text-[#111827]">
                                {memberToDelete.name || "this member"}
                            </span>{" "}
                            from the pitch?
                        </p>
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setMemberToDelete(null)}
                                className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#ECEFF4]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deletingMember}
                                onClick={handleConfirmRemoveMember}
                                className="flex items-center gap-2 rounded-xl bg-[#991B1B] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#7F1D1D] disabled:opacity-50"
                            >
                                {deletingMember && (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}{" "}
                                Confirm Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
