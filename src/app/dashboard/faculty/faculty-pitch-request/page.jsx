/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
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
import { deletePitchRequest } from '@/lib/action/joinRequest';
import { getUserJoinRequests } from '@/lib/api/joinRequest';
import { useSession } from '@/lib/auth-client';
import Pagination from '@/components/common/Pagination';

const STATUS_OPTIONS = [
    { label: 'All Status', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Accepted', value: 'ACCEPTED' },
    { label: 'Rejected', value: 'REJECTED' },
];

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

function MyPitchRequestsContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // URL Query Params
    const searchQuery = searchParams.get('q') || '';
    const selectedStatus = searchParams.get('status') || 'ALL';
    const pageFromUrl = parseInt(searchParams.get('page'), 10) || 1;
    const limit = 9;

    const [requests, setRequests] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchInput, setSearchInput] = useState(searchQuery);

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const { data: session } = useSession();
    const userId = session?.user?.id || '';

    // URL Query Parameter Helper
    const updateQueryParams = useCallback(
        (key, value, resetPage = false) => {
            const params = new URLSearchParams(searchParams.toString());

            if (value && value !== 'ALL' && value.trim() !== '') {
                params.set(key, value);
            } else {
                params.delete(key);
            }

            if (resetPage) {
                params.delete('page');
            }

            router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        },
        [pathname, router, searchParams]
    );

    // Live Debounce for Search Input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== searchQuery) {
                updateQueryParams('q', searchInput, true);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput, searchQuery, updateQueryParams]);

    // Sync input field when URL updates (Back/Forward navigation)
    useEffect(() => {
        setSearchInput(searchQuery);
    }, [searchQuery]);

    // Fetch Requests with Filters & Pagination
    const fetchRequests = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError(null);

            const res = await getUserJoinRequests(userId, {
                q: searchQuery,
                status: selectedStatus,
                page: pageFromUrl,
                limit,
            });

            if (res?.success) {
                setRequests(res.data || []);
                setTotalPages(
                    res.totalPages ||
                    Math.ceil((res.total || res.data?.length || 0) / limit) ||
                    1
                );
            } else {
                setError(res?.error || 'Failed to fetch pitch requests');
            }
        } catch (err) {
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }, [userId, searchQuery, selectedStatus, pageFromUrl, limit]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    // Page Change Handler
    const handlePageChange = (newPage) => {
        const params = new URLSearchParams(searchParams.toString());
        if (newPage > 1) {
            params.set('page', newPage.toString());
        } else {
            params.delete('page');
        }
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
                fetchRequests();
            }
        } catch (err) {
            console.error('Error deleting request:', err);
        } finally {
            setIsDeleting(false);
        }
    };

    const renderStatusBadge = (status) => {
        switch (status) {
            case 'ACCEPTED':
                return (
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                        <CheckCircle2 size={14} /> Accepted
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#991B1B]">
                        <XCircle size={14} /> Rejected
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#4B5563]">
                        <Clock size={14} /> Pending
                    </span>
                );
        }
    };

    return (
        <div className="mx-auto max-w-350 space-y-6 bg-[#FFFFFF] text-[#111827] ">
            {/* Header Section */}
            <div className="border-b border-[#E2E6EC] pb-5">
                <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl md:text-3xl">
                    My Pitch <span className="text-[#B45309]">Requests</span>
                </h1>
                <p className="mt-1 text-xs text-[#4B5563] sm:text-sm">
                    Manage and track all join requests you submitted to team pitches.
                </p>
            </div>

            {/* Filter and Search Bar */}
            <div className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 sm:p-5">
                <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                    {/* Status Dropdown Filter */}
                    <div className="relative w-full sm:w-56">
                        <div className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[#B45309]">
                            <Filter size={16} />
                        </div>
                        <select
                            value={selectedStatus}
                            onChange={(e) =>
                                updateQueryParams('status', e.target.value, true)
                            }
                            className="w-full cursor-pointer appearance-none rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-xs text-[#111827] outline-none transition-colors focus:border-[#B45309] sm:text-sm"
                        >
                            {STATUS_OPTIONS.map((opt) => (
                                <option
                                    key={opt.value}
                                    value={opt.value}
                                    className="bg-[#FFFFFF] text-[#111827]"
                                >
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]">
                            <ChevronDown size={16} />
                        </div>
                    </div>

                    {/* Search Input */}
                    <div className="relative w-full sm:w-80">
                        <Search
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
                            size={16}
                        />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search pitch, role or message..."
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-xs text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] sm:text-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Content Display */}
            {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-[#4B5563]">
                    <Loader2
                        size={36}
                        className="mb-3 animate-spin text-[#B45309]"
                    />
                    <p className="text-sm">Fetching your requests...</p>
                </div>
            ) : error ? (
                <div className="mx-auto my-8 max-w-xl rounded-2xl border border-[#991B1B]/30 bg-[#FEF2F2] p-6 text-center text-[#991B1B]">
                    <p className="mb-3 text-sm font-medium">{error}</p>
                    <button
                        type="button"
                        onClick={fetchRequests}
                        className="rounded-xl bg-[#991B1B] px-4 py-1.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D]"
                    >
                        Retry
                    </button>
                </div>
            ) : requests.length === 0 ? (
                <div className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 py-16 text-center">
                    <p className="mb-4 text-sm text-[#4B5563] sm:text-base">
                        No pitch join requests found matching your filters.
                    </p>
                    <Link
                        href="/pitches"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:text-sm"
                    >
                        Browse Pitches <ExternalLink size={16} />
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {requests.map((item) => {
                            const requester = getRequesterInfo(item, session?.user);

                            return (
                                <div
                                    key={item.requestId}
                                    className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-t-4 border-[#fb701a] bg-[#FFFFFF] p-4 shadow-md transition-colors hover:border-[#92400E] sm:p-5"
                                >
                                    <div className="pt-1">
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <span className="max-w-[120px] truncate rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#374151] sm:text-xs">
                                                {item.category || 'General'}
                                            </span>
                                            {renderStatusBadge(item.status)}
                                        </div>

                                        <Link
                                            href={`/pitches/${item.pitchId}`}
                                            className="group mb-2 flex items-center justify-between gap-2 text-base font-bold text-[#111827] transition-colors hover:text-[#B45309] sm:text-lg"
                                        >
                                            <span className="line-clamp-1">
                                                {item.pitchTitle}
                                            </span>
                                            <ExternalLink
                                                size={16}
                                                className="shrink-0 text-[#B45309] opacity-0 transition-opacity group-hover:opacity-100"
                                            />
                                        </Link>

                                        <div className="mb-3 text-xs text-[#374151] sm:text-sm">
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
                                                <User size={13} className="shrink-0 text-[#B45309]" />
                                                <span className="truncate">{requester.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[#4B5563]">
                                                <Mail size={13} className="shrink-0 text-[#6B7280]" />
                                                <span className="truncate">{requester.email}</span>
                                            </div>
                                        </div>

                                        <div className="mb-4 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                                            <p className="mb-1 text-[11px] font-semibold text-[#6B7280]">
                                                Message:
                                            </p>
                                            <p className="line-clamp-3 break-words text-xs italic text-[#374151]">
                                                {item.message || 'No message provided.'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-3 text-[11px] text-[#6B7280] sm:text-xs">
                                        <span className="truncate pr-2">
                                            Applied:{' '}
                                            {item.createdAt
                                                ? new Date(item.createdAt).toLocaleDateString()
                                                : 'N/A'}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleOpenDeleteModal(item)}
                                            className="shrink-0 rounded-lg p-2 text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B]"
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
                        currentPage={pageFromUrl}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </>
            )}

            {/* Modal */}
            {isModalOpen && selectedRequest && (
                <div
                    onClick={handleCloseModal}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-5 text-[#111827] sm:p-6"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1"
                        />

                        <div className="mb-3 flex items-center gap-3 pt-1">
                            <div className="shrink-0 rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-2 text-[#991B1B]">
                                <AlertTriangle size={22} />
                            </div>
                            <h3 className="text-base font-bold text-[#111827] sm:text-lg">
                                Withdraw Request?
                            </h3>
                        </div>

                        <p className="mb-4 break-words text-xs text-[#4B5563] sm:text-sm">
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
                                className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50 sm:text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteConfirm}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-50 sm:text-sm"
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

export default function MyPitchRequestsPage() {
    return (
        <Suspense
            fallback={
                <div className="flex justify-center bg-[#FFFFFF] py-20 text-[#B45309]">
                    <Loader2 className="animate-spin" />
                </div>
            }
        >
            <MyPitchRequestsContent />
        </Suspense>
    );
}