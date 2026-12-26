'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    Search,
    BookOpen,
    Filter,
    ArrowRight,
    Sparkles,
    X,
} from 'lucide-react';
import { getPublicCurriculum } from '@/lib/api/curriculum';
import Pagination from '@/components/common/Pagination';

const SEMESTERS = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const DEPARTMENTS = ['CSE', 'EEE', 'ECE', 'Civil'];

function LandingCurriculumContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const selectedDept = searchParams.get('department') || 'CSE';
    const selectedSemester = searchParams.get('semester') || 'All';
    const searchQuery = searchParams.get('q') || '';
    const pageFromUrl = parseInt(searchParams.get('page'), 10) || 1;
    const limit = 9;

    const [resources, setResources] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState(searchQuery);

    // URL Query Parameter Updating Helper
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

    // Live Debounce for Search Input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== searchQuery) {
                updateQueryParams('q', searchInput, true);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput, searchQuery, updateQueryParams]);

    // Sync search input when URL query changes directly (e.g. Back/Forward button)
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setSearchInput(searchQuery);
        });

        return () => cancelAnimationFrame(frame);
    }, [searchQuery]);

    // Fetch Curriculum Data based on Query Params & Page
    useEffect(() => {
        let active = true;

        const fetchCurriculum = async () => {
            setLoading(true);
            try {
                const res = await getPublicCurriculum(
                    selectedDept,
                    selectedSemester,
                    searchQuery,
                    pageFromUrl,
                    limit
                );

                if (!active) return;

                if (res?.data) {
                    const list = res.data || [];
                    const total = res.total ?? list.length;
                    setResources(list);
                    setTotalCount(total);
                    setTotalPages(
                        res.totalPages || Math.ceil(total / limit) || 1
                    );
                } else {
                    setResources([]);
                    setTotalCount(0);
                    setTotalPages(1);
                }
            } catch (error) {
                if (!active) return;
                console.error('Failed to load curriculum:', error);
                setResources([]);
                setTotalCount(0);
                setTotalPages(1);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchCurriculum();
        return () => {
            active = false;
        };
    }, [selectedDept, selectedSemester, searchQuery, pageFromUrl]);

    // Page Navigation Handler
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
        searchQuery.trim() !== '';

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-4 py-12 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-8">
                {/* Hero Header with Go to Classroom CTA */}
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-6 sm:p-8 md:flex-row md:items-center">
                    <div className="max-w-2xl space-y-3">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#E2E6EC] bg-[#FEF3C7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                            <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                            Academic Structure
                        </span>
                        <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                            Explore Our{' '}
                            <span className="text-[#B45309]">Curriculum</span>
                        </h1>
                        <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
                            Browse course modules, lecture slides, syllabus
                            guidelines, and academic reference materials.
                        </p>
                    </div>

                    <Link
                        href="/classroom"
                        className="group inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        <BookOpen className="h-4 w-4" />
                        <span>Go to Classroom</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                </div>

                {/* Control Bar: Department, Search & Semester */}
                <div className="space-y-4 rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-4 sm:p-5">
                    <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-center">
                        {/* Department Selector */}
                        <div className="flex flex-wrap items-center gap-2">
                            <Filter className="hidden h-4 w-4 text-[#B45309] sm:block" />
                            <span className="hidden text-xs font-semibold uppercase tracking-wider text-[#4B5563] sm:block">
                                Dept:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {DEPARTMENTS.map((dept) => {
                                    const isSelected = selectedDept === dept;
                                    return (
                                        <button
                                            key={dept}
                                            type="button"
                                            onClick={() =>
                                                updateQueryParams(
                                                    'department',
                                                    dept,
                                                    true
                                                )
                                            }
                                            className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${isSelected
                                                ? 'border-[#B45309] bg-[#B45309] text-[#FFFFFF]'
                                                : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#374151] hover:border-[#B45309]/40 hover:bg-[#FEF3C7]/60 hover:text-[#92400E]'
                                                }`}
                                        >
                                            {dept}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full lg:w-88">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search course code, name or title..."
                                className="w-full rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-9 text-sm text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:outline-none"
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
                                            updateQueryParams(
                                                'semester',
                                                sem,
                                                true
                                            )
                                        }
                                        className={`whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${isActive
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
                            resources in{' '}
                            <span className="font-semibold text-[#92400E]">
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

                {/* Course Grid */}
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
                                    <div className="h-7 w-24 rounded-lg bg-[#F5F7FA]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : resources.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-12 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563]">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <p className="text-lg font-bold text-[#111827]">
                            No curriculum materials found.
                        </p>
                        <p className="mt-1 text-sm text-[#4B5563]">
                            Try selecting a different department, semester, or
                            search query.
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
                            {resources.map((item) => (
                                <Link
                                    key={item._id}
                                    href={`/resources/${item._id}`}
                                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl shadow-md border-t-4 border-[#f38039] bg-[#FFFFFF] p-6 transition-colors hover:border-[#92400E]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-x-0 top-0 h-1 transition-colors"
                                    />

                                    <div className="pt-1">
                                        <div className="mb-4 flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#92400E]">
                                                {item.semester} Semester
                                            </span>
                                            <span className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#4B5563]">
                                                {item.documentType || 'PDF'}
                                            </span>
                                        </div>

                                        <h3 className="line-clamp-1 text-lg font-bold tracking-tight text-[#111827] transition-colors group-hover:text-[#B45309]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 mb-3 text-xs font-semibold text-[#92400E]">
                                            {item.courseName}{' '}
                                            <span className="text-[#4B5563]">
                                                • {item.courseId}
                                            </span>
                                        </p>

                                        {item.description && (
                                            <p className="mb-5 line-clamp-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-[#E2E6EC] pt-4">
                                        <span className="text-xs font-medium text-[#4B5563]">
                                            View full details
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors group-hover:bg-[#92400E]">
                                            Open
                                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Reusable Pagination */}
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

export default function LandingCurriculumPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
            <LandingCurriculumContent />
        </Suspense>
    );
}