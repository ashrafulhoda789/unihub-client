"use client";

import { useState, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
    Shield,
    UserCheck,
    Mail,
    Calendar,
    Loader2,
    CheckCircle2,
    AlertCircle,
    X,
    Search,
} from "lucide-react";
import { updateUserRole } from "@/lib/action/users";
import Pagination from "@/components/common/Pagination";

const INITIAL_CONFIRM_MODAL = {
    isOpen: false,
    userId: null,
    userName: "",
    currentRole: "",
    newRole: "",
};

const ROLE_BADGE_STYLES = {
    admin: "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]",
    faculty: "border-[#78350F]/30 bg-[#FAF8F5] text-[#78350F]",
    student: "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]",
};

export default function UserTableClient({ users }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [updatingId, setUpdatingId] = useState(null);
    const [message, setMessage] = useState(null);

    const searchQuery = searchParams.get("search") || "";
    const roleFilter = searchParams.get("role") || "all";
    const currentPage = Number(searchParams.get("page")) || 1;
    const itemsPerPage = 10;

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState(INITIAL_CONFIRM_MODAL);

    const updateQueryParam = (updates) => {
        const params = new URLSearchParams(searchParams.toString());

        Object.entries(updates).forEach(([key, value]) => {
            if (value && value !== "all") {
                params.set(key, String(value));
            } else {
                params.delete(key);
            }
        });

        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const handleSearchChange = (e) => {
        updateQueryParam({ search: e.target.value, page: 1 });
    };

    const handleRoleFilterChange = (e) => {
        updateQueryParam({ role: e.target.value, page: 1 });
    };

    const handlePageChange = (page) => {
        updateQueryParam({ page });
    };

    // Filter and Search Logic
    const filteredUsers = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return users.filter((user) => {
            const name = (user.name || "").toLowerCase();
            const email = (user.email || "").toLowerCase();
            const role = (user.role || "student").toLowerCase();

            const matchesSearch = name.includes(q) || email.includes(q);
            const matchesRole =
                roleFilter === "all" || role === roleFilter.toLowerCase();

            return matchesSearch && matchesRole;
        });
    }, [users, searchQuery, roleFilter]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredUsers.slice(start, start + itemsPerPage);
    }, [filteredUsers, currentPage, itemsPerPage]);

    const handleSelectChange = (user, newRole) => {
        const currentRole = (user.role || "student").toLowerCase();
        if (currentRole === newRole.toLowerCase()) return;

        setConfirmModal({
            isOpen: true,
            userId: user?.id || user._id,
            userName: user.name || "Unnamed User",
            currentRole,
            newRole: newRole.toLowerCase(),
        });
    };

    const handleConfirmRoleChange = async () => {
        const { userId, newRole } = confirmModal;
        setConfirmModal(INITIAL_CONFIRM_MODAL);
        setUpdatingId(userId);
        setMessage(null);

        const res = await updateUserRole(userId, newRole);

        if (res?.success) {
            setMessage({ type: "success", text: "Role updated successfully!" });
            router.refresh();
            setTimeout(() => setMessage(null), 3000);
        }
        setUpdatingId(null);
    };

    const controlClass =
        "rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] text-xs text-[#111827] outline-none transition-colors focus:border-[#B45309] disabled:opacity-50";

    return (
        <div className="space-y-4 text-[#111827]">
            {/* Success Toast */}
            {message && (
                <div className="flex items-center gap-2 rounded-2xl border border-[#B45309]/30 bg-[#FEF3C7] p-4 text-xs font-semibold text-[#92400E]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> {message.text}
                </div>
            )}

            {/* Search and Filter Bar */}
            <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 sm:flex-row sm:items-center">
                {/* Search Input */}
                <div className="relative w-full sm:w-80">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className={`${controlClass} w-full py-2.5 pl-10 pr-4 sm:py-2 placeholder-[#9CA3AF]`}
                    />
                </div>

                {/* Role Filter Dropdown */}
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
                    <span className="shrink-0 text-xs font-medium text-[#4B5563]">
                        Filter Role:
                    </span>
                    <select
                        value={roleFilter}
                        onChange={handleRoleFilterChange}
                        className={`${controlClass} w-full cursor-pointer capitalize px-3 py-2.5 sm:w-auto sm:py-2`}
                    >
                        <option value="all">All Roles</option>
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>

            {/* Users Content Container */}
            <div className="overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF]">
                {paginatedUsers.length === 0 ? (
                    <div className="py-20 text-center text-xs text-[#6B7280]">
                        No users found.
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-[#E2E6EC] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                                        <th className="px-6 py-4">User Profile</th>
                                        <th className="px-6 py-4">Email Address</th>
                                        <th className="px-6 py-4">Joined Date</th>
                                        <th className="px-6 py-4">Current Role</th>
                                        <th className="px-6 py-4 text-right">
                                            Change Role
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E6EC] text-xs text-[#374151]">
                                    {paginatedUsers.map((user) => {
                                        const userId = user?.id || user._id;
                                        const currentRole = (
                                            user.role || "student"
                                        ).toLowerCase();
                                        const isUpdating = updatingId === userId;

                                        return (
                                            <tr
                                                key={userId}
                                                className="transition-colors hover:bg-[#FAF8F5]"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {user.image ? (
                                                            <img
                                                                src={user.image}
                                                                alt={
                                                                    user.name ||
                                                                    "User"
                                                                }
                                                                className="h-9 w-9 shrink-0 rounded-xl border border-[#D1D5DB] object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] font-bold uppercase text-[#92400E]">
                                                                {user.name
                                                                    ? user.name[0]
                                                                    : "U"}
                                                            </div>
                                                        )}

                                                        <span className="max-w-[180px] truncate font-semibold text-[#111827]">
                                                            {user.name ||
                                                                "Unnamed User"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-[#4B5563]">
                                                    <span className="flex max-w-[200px] items-center gap-1.5 truncate">
                                                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />{" "}
                                                        {user.email}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-[#4B5563]">
                                                    <span className="flex items-center gap-1.5">
                                                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                                                        {user.createdAt
                                                            ? new Date(
                                                                user.createdAt
                                                            ).toLocaleDateString()
                                                            : "N/A"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <RoleBadge role={currentRole} />
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        <select
                                                            disabled={isUpdating}
                                                            value={currentRole}
                                                            onChange={(e) =>
                                                                handleSelectChange(
                                                                    user,
                                                                    e.target.value
                                                                )
                                                            }
                                                            className={`${controlClass} cursor-pointer px-3 py-1.5`}
                                                        >
                                                            <option value="student">
                                                                Student
                                                            </option>
                                                            <option value="faculty">
                                                                Faculty
                                                            </option>
                                                            <option value="admin">
                                                                Admin
                                                            </option>
                                                        </select>
                                                        {isUpdating && (
                                                            <Loader2 className="h-4 w-4 animate-spin text-[#B45309]" />
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="block divide-y divide-[#E2E6EC] md:hidden">
                            {paginatedUsers.map((user) => {
                                const userId = user?.id || user._id;
                                const currentRole = (
                                    user.role || "student"
                                ).toLowerCase();
                                const isUpdating = updatingId === userId;

                                return (
                                    <div
                                        key={userId}
                                        className="space-y-3 p-4 transition-colors hover:bg-[#FAF8F5]"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                {user.image ? (
                                                    <img
                                                        src={user.image}
                                                        alt={user.name || "User"}
                                                        className="h-10 w-10 shrink-0 rounded-xl border border-[#D1D5DB] object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] font-bold uppercase text-[#92400E]">
                                                        {user.name
                                                            ? user.name[0]
                                                            : "U"}
                                                    </div>
                                                )}
                                                <div className="overflow-hidden">
                                                    <h4 className="truncate text-xs font-semibold text-[#111827]">
                                                        {user.name ||
                                                            "Unnamed User"}
                                                    </h4>
                                                    <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#4B5563]">
                                                        <Mail className="h-3 w-3 shrink-0 text-[#B45309]" />{" "}
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                            <RoleBadge role={currentRole} />
                                        </div>

                                        <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2 text-[11px] text-[#6B7280]">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-[#6B7280]" />
                                                {user.createdAt
                                                    ? new Date(
                                                        user.createdAt
                                                    ).toLocaleDateString()
                                                    : "N/A"}
                                            </span>

                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-medium text-[#6B7280]">
                                                    Role:
                                                </span>
                                                <select
                                                    disabled={isUpdating}
                                                    value={currentRole}
                                                    onChange={(e) =>
                                                        handleSelectChange(
                                                            user,
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${controlClass} cursor-pointer rounded-lg px-2.5 py-1`}
                                                >
                                                    <option value="student">
                                                        Student
                                                    </option>
                                                    <option value="faculty">
                                                        Faculty
                                                    </option>
                                                    <option value="admin">
                                                        Admin
                                                    </option>
                                                </select>
                                                {isUpdating && (
                                                    <Loader2 className="h-4 w-4 animate-spin text-[#B45309]" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {/* Pagination */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                siblingCount={1}
            />

            {/* Confirmation Modal */}
            {confirmModal.isOpen && (
                <div
                    onClick={() => setConfirmModal(INITIAL_CONFIRM_MODAL)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md space-y-6 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-[#B45309]"
                        />

                        <button
                            type="button"
                            onClick={() => setConfirmModal(INITIAL_CONFIRM_MODAL)}
                            aria-label="Close modal"
                            className="absolute right-5 top-5 rounded-lg p-1 text-[#6B7280] transition-colors hover:bg-[#FAF8F5] hover:text-[#111827]"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="flex items-center gap-4 pt-1">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]">
                                <AlertCircle className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-[#111827]">
                                    Confirm Role Change
                                </h3>
                                <p className="mt-0.5 text-xs text-[#4B5563]">
                                    Are you sure you want to update this user&apos;s
                                    role?
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2 rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-4 text-xs text-[#374151]">
                            <p className="truncate">
                                <span className="text-[#6B7280]">User:</span>{" "}
                                <strong className="text-[#111827]">
                                    {confirmModal.userName}
                                </strong>
                            </p>
                            <p className="capitalize">
                                <span className="text-[#6B7280]">
                                    Change Role:
                                </span>{" "}
                                <span className="font-semibold text-[#4B5563]">
                                    {confirmModal.currentRole}
                                </span>{" "}
                                →{" "}
                                <span className="font-semibold text-[#92400E]">
                                    {confirmModal.newRole}
                                </span>
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setConfirmModal(INITIAL_CONFIRM_MODAL)
                                }
                                className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmRoleChange}
                                className="rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                            >
                                Confirm & Update
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function RoleBadge({ role }) {
    const styleClass =
        ROLE_BADGE_STYLES[role] || ROLE_BADGE_STYLES.student;

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold capitalize ${styleClass}`}
        >
            {role === "admin" ? (
                <Shield className="h-3 w-3" />
            ) : (
                <UserCheck className="h-3 w-3" />
            )}
            {role}
        </span>
    );
}