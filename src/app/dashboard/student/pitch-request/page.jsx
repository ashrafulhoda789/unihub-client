/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Trash2,
    AlertTriangle,
    ExternalLink,
    Loader2,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    ChevronDown,
    User,
    Mail,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { deletePitchRequest } from '@/lib/action/joinRequest';
import { getUserJoinRequests } from '@/lib/api/joinRequest';
import { useSession } from '@/lib/auth-client';
import Pagination from '@/components/common/Pagination';

function getTopBorderClass(status) {
    const formatted = (status || 'PENDING').toUpperCase();
    if (formatted === 'ACCEPTED' || formatted === 'APPROVED') {
        return 'border-t-4 border-[#B45309]';
    }
    if (formatted === 'REJECTED') {
        return 'border-t-4 border-[#78350F]';
    }
    return 'border-t-4 border-[#D97706]';
}

function getRequesterInfo(item, fallbackUser) {
    const nested =
        item?.sender ||
        item?.requester ||
        item?.user ||
        item?.applicant ||
        item?.requestedBy ||
        item?.createdBy ||
        {};

    const name =
        item?.requesterName ||
        item?.senderName ||
        item?.userName ||
        item?.applicantName ||
        nested?.name ||
        nested?.fullName ||
        fallbackUser?.name ||
        'Unknown Sender';

    const email =
        item?.requesterEmail ||
        item?.senderEmail ||
        item?.userEmail ||
        item?.applicantEmail ||
        nested?.email ||
        fallbackUser?.email ||
        'No email available';

    return { name, email };
}

export default function MyPitchRequestsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const initialStatus = searchParams.get('status') || 'ALL';
    const initialQuery = searchParams.get('search') || '';
    const initialPage = Number(searchParams.get('page')) || 1;

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Search and Filter States
    const [searchQuery, setSearchQuery] = useState(initialQuery);
    const [statusFilter, setStatusFilter] = useState(initialStatus);

    // Pagination States
    const [currentPage, setCurrentPage] = useState(initialPage);
    const itemsPerPage = 6;

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const { data: session } = useSession();
    const userId = session?.user?.id || '';

    const updateURL = useCallback(
        (status, query, page) => {
            const params = new URLSearchParams();
            if (status && status !== 'ALL') params.set('status', status);
            if (query) params.set('search', query);
            if (page && page > 1) params.set('page', String(page));

            const queryString = params.toString();
            const url = queryString ? `?${queryString}` : window.location.pathname;
            router.replace(url, { scroll: false });
        },
        [router]
    );

    const fetchRequests = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const res = await getUserJoinRequests(userId);
            if (res?.success) {
                setRequests(res.data || []);
            } else {
                setError(res?.error || 'Failed to fetch pitch requests');
            }
        } catch (err) {
            setError(err?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleStatusChange = (e) => {
        const status = e.target.value;
        setStatusFilter(status);
        setCurrentPage(1);
        updateURL(status, searchQuery, 1);
    };

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        setCurrentPage(1);
        updateURL(statusFilter, query, 1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        updateURL(statusFilter, searchQuery, page);
    };

    const handleOpenDeleteModal = (reqItem) => {
        setSelectedRequest(reqItem);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (isDeleting) return;
        setIsModalOpen(false);
        setSelectedRequest(null);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedRequest) return;
        try {
            setIsDeleting(true);
            const res = await deletePitchRequest(
                selectedRequest.pitchId,
                selectedRequest.requestId
            );
            if (res?.success) {
                setRequests((prev) =>
                    prev.filter(
                        (item) => item.requestId !== selectedRequest.requestId
                    )
                );
                setIsModalOpen(false);
                setSelectedRequest(null);
            }
        } catch {
            // Error handling
        } finally {
            setIsDeleting(false);
        }
    };

    // Filtered requests based on search query and status filter
    const filteredRequests = useMemo(() => {
        return requests.filter((item) => {
            const title = (item.pitchTitle || '').toLowerCase();
            const role = (item.role || '').toLowerCase();
            const message = (item.message || '').toLowerCase();
            const requester = getRequesterInfo(item, session?.user);
            const query = searchQuery.toLowerCase();

            const matchesSearch =
                title.includes(query) ||
                role.includes(query) ||
                message.includes(query) ||
                requester.name.toLowerCase().includes(query) ||
                requester.email.toLowerCase().includes(query);

            const itemStatus = (item.status || 'PENDING').toUpperCase();
            const matchesStatus =
                statusFilter === 'ALL' || itemStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [requests, searchQuery, statusFilter, session?.user]);

    // Paginated requests
    const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
    const paginatedRequests = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredRequests.slice(start, start + itemsPerPage);
    }, [filteredRequests, currentPage, itemsPerPage]);

    const renderStatusBadge = (status) => {
        const formattedStatus = (status || 'PENDING').toUpperCase();
        switch (formattedStatus) {
            case 'ACCEPTED':
            case 'APPROVED':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                        <CheckCircle2 size={14} /> Accepted
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#991B1B]">
                        <XCircle size={14} /> Rejected
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#4B5563]">
                        <Clock size={14} /> Pending
                    </span>
                );
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center bg-[#FFFFFF] text-[#4B5563]">
                <Loader2 size={36} className="mb-3 animate-spin text-[#B45309]" />
                <p className="text-sm">Fetching your requests...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto my-8 max-w-xl rounded-2xl border border-[#991B1B]/30 bg-[#FEF2F2] p-6 text-center text-[#991B1B]">
                <p className="mb-3 font-medium">{error}</p>
                <button
                    type="button"
                    onClick={fetchRequests}
                    className="rounded-xl bg-[#991B1B] px-4 py-1.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D]"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-350 bg-[#FFFFFF] text-[#111827]">
            <div className="mb-6 border-b border-[#E2E6EC] pb-6">
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                    My Pitch <span className="text-[#B45309]">Requests</span>
                </h1>
                <p className="mt-1 text-sm text-[#4B5563]">
                    Manage and track all join requests you submitted to team pitches.
                </p>
            </div>

            {/* Filter and Search Bar Container */}
            <div className="mb-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:p-4 lg:flex-row">
                {/* Status Dropdown Filter */}
                <div className="relative w-full lg:w-56">
                    <div className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[#B45309]">
                        <Filter size={16} />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={handleStatusChange}
                        className="w-full cursor-pointer appearance-none rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-xs font-medium text-[#111827] outline-none transition-colors focus:border-[#B45309]"
                    >
                        <option value="ALL">ALL STATUS</option>
                        <option value="PENDING">PENDING</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="REJECTED">REJECTED</option>
                    </select>
                    <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]">
                        <ChevronDown size={16} />
                    </div>
                </div>

                {/* Search Input */}
                <div className="relative w-full lg:w-80">
                    <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
                        size={16}
                    />
                    <input
                        type="text"
                        placeholder="Search pitch, role, sender or message..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-xs text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309]"
                    />
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] py-16 text-center">
                    <p className="mb-4 text-base text-[#4B5563]">
                        You have not submitted any pitch join requests yet.
                    </p>
                    <Link
                        href="/pitches"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        Browse Pitches <ExternalLink size={16} />
                    </Link>
                </div>
            ) : filteredRequests.length === 0 ? (
                <div className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] py-12 text-center">
                    <p className="text-sm text-[#4B5563]">
                        No matching pitch requests found.
                    </p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {paginatedRequests.map((item) => {
                            const requester = getRequesterInfo(item, session?.user);

                            return (
                                <div
                                    key={item.requestId}
                                    className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-5 transition-colors hover:border-[#92400E] ${getTopBorderClass(
                                        item.status
                                    )}`}
                                >
                                    <div>
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <span className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#374151]">
                                                {item.category || 'General'}
                                            </span>
                                            {renderStatusBadge(item.status)}
                                        </div>

                                        <Link
                                            href={`/pitches/${item.pitchId}`}
                                            className="group mb-2 flex items-center justify-between text-lg font-bold text-[#111827] transition-colors hover:text-[#B45309]"
                                        >
                                            <span className="line-clamp-1">
                                                {item.pitchTitle}
                                            </span>
                                            <ExternalLink
                                                size={16}
                                                className="shrink-0 text-[#B45309] opacity-0 transition-opacity group-hover:opacity-100"
                                            />
                                        </Link>

                                        <div className="mb-3 text-sm text-[#374151]">
                                            <span className="text-[#6B7280]">
                                                Requested Role:
                                            </span>{' '}
                                            <span className="font-semibold text-[#92400E]">
                                                {item.role || 'Developer'}
                                            </span>
                                        </div>

                                        {/* Sent By (Name & Email) */}
                                        <div className="mb-3 space-y-1 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] px-3 py-2 text-xs">
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                                                Sent By
                                            </p>
                                            <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                                                <User
                                                    size={13}
                                                    className="shrink-0 text-[#B45309]"
                                                />
                                                <span className="truncate">
                                                    {requester.name}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[#4B5563]">
                                                <Mail
                                                    size={13}
                                                    className="shrink-0 text-[#6B7280]"
                                                />
                                                <span className="truncate">
                                                    {requester.email}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mb-4 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                                            <p className="mb-1 text-xs font-semibold text-[#6B7280]">
                                                Message:
                                            </p>
                                            <p className="line-clamp-3 break-words text-xs italic text-[#374151]">
                                                {item.message ||
                                                    'No message provided.'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-3 text-xs text-[#6B7280]">
                                        <span>
                                            Applied on:{' '}
                                            {item.createdAt
                                                ? new Date(
                                                      item.createdAt
                                                  ).toLocaleDateString()
                                                : 'N/A'}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleOpenDeleteModal(item)
                                            }
                                            className="rounded-lg p-2 text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                                            title="Cancel/Delete Request"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </>
            )}

            {isModalOpen && selectedRequest && (
                <div
                    onClick={handleCloseModal}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                        />

                        <div className="mb-3 flex items-center gap-3 pt-1">
                            <div className="rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-2 text-[#991B1B]">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-[#111827]">
                                Withdraw Request?
                            </h3>
                        </div>

                        <p className="mb-4 text-sm text-[#4B5563]">
                            Are you sure you want to withdraw your join request
                            for{' '}
                            <span className="font-semibold text-[#111827]">
                                {selectedRequest.pitchTitle}
                            </span>
                            ? This action cannot be undone.
                        </p>

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                disabled={isDeleting}
                                className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteConfirm}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-50"
                            >
                                {isDeleting && (
                                    <Loader2 size={16} className="animate-spin" />
                                )}
                                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}