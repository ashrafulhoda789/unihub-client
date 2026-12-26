/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    Search,
    Filter,
    GraduationCap,
    Folder,
    ArrowLeft,
    ArrowRight,
    X,
} from 'lucide-react';
import { getPublicClassroomResources } from '@/lib/api/classroom';
import Pagination from '@/components/common/Pagination';

const DEPARTMENTS = ['CSE', 'EEE', 'ECE', 'Civil'];
const SEMESTERS = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const CATEGORIES = [
    { id: 'mid', label: 'Midterm' },
    { id: 'final', label: 'Final' },
    { id: 'book', label: 'Books & Notes' },
];

function ClassroomContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // URL Query Params tracking
    const selectedDept = searchParams.get('department') || 'CSE';
    const selectedSemester = searchParams.get('semester') || 'All';
    const classroomCategory = searchParams.get('category') || 'mid';
    const searchQuery = searchParams.get('q') || '';
    const pageFromUrl = parseInt(searchParams.get('page'), 10) || 1;
    const limit = 6;

    const [resources, setResources] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState(searchQuery);

    // URL Param Updater Helper
    const updateQueryParams = useCallback(
        (key, value, resetPage = false) => {
            const params = new URLSearchParams(searchParams.toString());

            if (value && value !== 'All' && value.trim() !== '') {
                params.set(key, value.trim());
            } else {
                params.delete(key);
            }

            if (resetPage) {
                params.delete('page');
            }

            const queryString = params.toString();
            router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
                scroll: false,
            });
        },
        [pathname, router, searchParams]
    );

    // Search Debounce Effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== searchQuery) {
                updateQueryParams('q', searchInput, true);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput, searchQuery, updateQueryParams]);

    // Sync input when URL changes back/forth
    useEffect(() => {
        setSearchInput(searchQuery);
    }, [searchQuery]);

    // Fetch API Data using `getPublicClassroomResources`
    useEffect(() => {
        let isMounted = true;

        const fetchClassroomData = async () => {
            setLoading(true);
            try {
                const res = await getPublicClassroomResources(
                    selectedDept,
                    selectedSemester,
                    classroomCategory,
                    searchQuery,
                    pageFromUrl,
                    limit
                );

                if (!isMounted) return;

                if (res?.data) {
                    const list = res.data || [];
                    const total = res.total ?? list.length;
                    setResources(list);
                    setTotalCount(total);
                    setTotalPages(
                        res.totalPages || Math.ceil(total / limit) || 1
                    );
                } else if (Array.isArray(res)) {
                    setResources(res);
                    setTotalCount(res.length);
                    setTotalPages(1);
                } else {
                    setResources([]);
                    setTotalCount(0);
                    setTotalPages(1);
                }
            } catch (error) {
                if (!isMounted) return;
                console.error('Failed to load classroom resources:', error);
                setResources([]);
                setTotalCount(0);
                setTotalPages(1);
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchClassroomData();

        return () => {
            isMounted = false;
        };
    }, [selectedDept, selectedSemester, classroomCategory, searchQuery, pageFromUrl]);

    // Pagination Handler
    const handlePageChange = (newPage) => {
        const params = new URLSearchParams(searchParams.toString());
        if (newPage > 1) {
            params.set('page', newPage.toString());
        } else {
            params.delete('page');
        }
        const queryString = params.toString();
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
            scroll: false,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleResetFilters = () => {
        setSearchInput('');
        router.replace(pathname, { scroll: false });
    };

    const hasActiveFilters =
        selectedDept !== 'CSE' ||
        selectedSemester !== 'All' ||
        classroomCategory !== 'mid' ||
        searchQuery.trim() !== '';

    const activeCategoryLabel =
        CATEGORIES.find((c) => c.id === classroomCategory)?.label || 'Midterm';

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-8">
                {/* Header & Back Link */}
                <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-6 sm:flex-row sm:items-center sm:p-7">
                    <div>
                        <Link
                            href="/resources"
                            className="group mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] transition-colors hover:text-[#B45309]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                            Back to Public Curriculum
                        </Link>
                        <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                                <GraduationCap className="h-5 w-5" />
                            </span>
                            Academic <span className="text-[#B45309]">Classroom</span>
                        </h1>
                    </div>

                    {/* Department Quick Filter */}
                    <div className="flex items-center gap-2 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-1.5">
                        <Filter className="ml-2 hidden h-4 w-4 text-[#B45309] sm:block" />
                        <span className="hidden text-xs font-semibold uppercase tracking-wider text-[#4B5563] sm:inline">
                            Dept:
                        </span>
                        <div className="flex gap-1">
                            {DEPARTMENTS.map((dept) => {
                                const isSelected = selectedDept === dept;
                                return (
                                    <button
                                        key={dept}
                                        type="button"
                                        onClick={() =>
                                            updateQueryParams('department', dept, true)
                                        }
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                            isSelected
                                                ? 'bg-[#B45309] text-[#FFFFFF]'
                                                : 'text-[#374151] hover:bg-[#FEF3C7]/70 hover:text-[#92400E]'
                                        }`}
                                    >
                                        {dept}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Control Panel: Search, Category Tabs & Semester Selectors */}
                <div className="space-y-4 rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-4 sm:p-5">
                    <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
                        {/* Category Segment Tabs */}
                        <div className="flex w-full rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-1 md:w-auto">
                            {CATEGORIES.map((cat) => {
                                const isActive = classroomCategory === cat.id;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            updateQueryParams('category', cat.id, true)
                                        }
                                        className={`flex-1 rounded-lg px-5 py-2 text-xs font-semibold transition-colors md:flex-initial ${
                                            isActive
                                                ? 'bg-[#B45309] text-[#FFFFFF]'
                                                : 'text-[#4B5563] hover:bg-[#F5F7FA] hover:text-[#111827]'
                                        }`}
                                    >
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full md:w-80">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search materials, course name..."
                                className="w-full rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-9 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:outline-none sm:text-sm"
                            />
                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={() => setSearchInput('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#4B5563] hover:bg-[#ECEFF4] hover:text-[#111827]"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Semester Navigation Tabs */}
                    <div className="border-t border-[#E2E6EC] pt-4">
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {SEMESTERS.map((sem) => {
                                const isActive = selectedSemester === sem;
                                return (
                                    <button
                                        key={sem}
                                        type="button"
                                        onClick={() =>
                                            updateQueryParams('semester', sem, true)
                                        }
                                        className={`whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                            isActive
                                                ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                                                : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563] hover:border-[#D1D5DB] hover:bg-[#ECEFF4] hover:text-[#111827]'
                                        }`}
                                    >
                                        {sem === 'All'
                                            ? 'All Semesters'
                                            : `${sem} Semester`}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Active Filter Summary */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E6EC] pt-3 text-xs text-[#4B5563]">
                        <span>
                            Showing{' '}
                            <strong className="font-semibold text-[#111827] tabular-nums">
                                {loading ? '...' : resources.length}
                            </strong>{' '}
                            of{' '}
                            <strong className="font-semibold text-[#111827] tabular-nums">
                                {loading ? '...' : totalCount}
                            </strong>{' '}
                            <span className="font-semibold text-[#92400E]">
                                {activeCategoryLabel}
                            </span>{' '}
                            materials in{' '}
                            <span className="font-semibold text-[#111827]">
                                {selectedDept}
                            </span>
                            {selectedSemester !== 'All' && (
                                <>
                                    {' '}
                                    •{' '}
                                    <span className="font-semibold text-[#92400E]">
                                        {selectedSemester} Semester
                                    </span>
                                </>
                            )}
                        </span>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="font-semibold text-[#B45309] hover:text-[#92400E] hover:underline"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Resource Grid Listing */}
                {loading ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className="flex h-60 flex-col justify-between rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6"
                            >
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <div className="h-6 w-24 rounded-md bg-[#F5F7FA]" />
                                        <div className="h-5 w-12 rounded bg-[#F5F7FA]" />
                                    </div>
                                    <div className="h-6 w-3/4 rounded bg-[#F5F7FA]" />
                                    <div className="h-4 w-1/2 rounded bg-[#F5F7FA]" />
                                    <div className="h-4 w-full rounded bg-[#F5F7FA]" />
                                </div>
                                <div className="flex justify-between border-t border-[#E2E6EC] pt-4">
                                    <div className="h-4 w-24 rounded bg-[#F5F7FA]" />
                                    <div className="h-7 w-20 rounded-lg bg-[#F5F7FA]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : resources.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-12 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563]">
                            <Folder className="h-6 w-6" />
                        </div>
                        <p className="text-lg font-bold text-[#111827]">
                            No resources available.
                        </p>
                        <p className="mt-1 text-sm text-[#4B5563]">
                            Try changing your filters or searching for something else.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                            >
                                Reset All Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {resources.map((item, index) => {
                                const resourceId = item._id || item.id;
                                const cardContent = (
                                    <div className="group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl shadow-md border-t-4 border-[#f38039] bg-[#FFFFFF] p-6 transition-colors hover:border-[#92400E]">
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-0 top-0 h-1 transition-colors"
                                        />

                                        <div className="pt-1">
                                            <div className="mb-4 flex items-start justify-between gap-2">
                                                <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#92400E]">
                                                    {item.semester || selectedSemester} Semester
                                                </span>
                                                <span className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                                                    {item.documentType || 'PDF'}
                                                </span>
                                            </div>

                                            <h3 className="mb-1 line-clamp-1 text-lg font-bold tracking-tight text-[#111827] transition-colors group-hover:text-[#B45309]">
                                                {item.title}
                                            </h3>

                                            {item.courseName && (
                                                <p className="mb-3 text-xs font-semibold text-[#92400E]">
                                                    {item.courseName}{' '}
                                                    {item.courseId ? (
                                                        <span className="text-[#4B5563]">
                                                            • {item.courseId}
                                                        </span>
                                                    ) : null}
                                                </p>
                                            )}

                                            {item.description && (
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2E6EC] pt-4">
                                            <span className="text-xs font-medium text-[#4B5563]">
                                                View full details
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors group-hover:bg-[#92400E]">
                                                Open
                                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </div>
                                );

                                return resourceId ? (
                                    <Link
                                        key={resourceId}
                                        href={`/classroom/${resourceId}`}
                                        className="block h-full"
                                    >
                                        {cardContent}
                                    </Link>
                                ) : (
                                    <div key={item.title || index} className="h-full">
                                        {cardContent}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Reusable Pagination Component */}
                        <div className="pt-2">
                            <Pagination
                                currentPage={pageFromUrl}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default function ClassroomPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
            <ClassroomContent />
        </Suspense>
    );
}