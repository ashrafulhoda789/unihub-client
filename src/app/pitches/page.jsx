'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    Search,
    Filter,
    Users,
    ArrowRight,
    Sparkles,
    Lock,
    Clock,
    CheckCircle2,
    X,
} from 'lucide-react';
import { getAllPitches } from '@/lib/api/myPitch';
import Link from 'next/link';
import Pagination from '@/components/common/Pagination';

const CATEGORIES = [
    'All',
    'DSA',
    'Web Dev',
    'Machine Learning',
    'Embedded Systems',
    'Cyber Security',
];

const PitchesContent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // URL Param values
    const categoryFromUrl = searchParams.get('category') || 'All';
    const searchFromUrl = searchParams.get('search') || '';
    const pageFromUrl = parseInt(searchParams.get('page'), 10) || 1;
    const limit = 9;

    const [pitches, setPitches] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchFromUrl);
    const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);

    // Helper: Update URL Parameters
    const updateUrlParams = useCallback(
        (newCategory, newSearch, newPage = 1) => {
            const params = new URLSearchParams(searchParams.toString());

            if (newCategory && newCategory !== 'All') {
                params.set('category', newCategory);
            } else {
                params.delete('category');
            }

            if (newSearch && newSearch.trim() !== '') {
                params.set('search', newSearch.trim());
            } else {
                params.delete('search');
            }

            if (newPage > 1) {
                params.set('page', newPage.toString());
            } else {
                params.delete('page');
            }

            const queryString = params.toString();
            router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
                scroll: false,
            });
        },
        [pathname, router, searchParams]
    );

    // Live Debounce Search Input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== searchFromUrl) {
                updateUrlParams(selectedCategory, search, 1);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [search, selectedCategory, searchFromUrl, updateUrlParams]);

    // Sync input states when URL changes directly (e.g. Back/Forward navigation)
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setSelectedCategory(categoryFromUrl);
            setSearch(searchFromUrl);
        });

        return () => cancelAnimationFrame(frame);
    }, [categoryFromUrl, searchFromUrl]);

    // Fetch API Data
    useEffect(() => {
        let active = true;

        const fetchPitches = async () => {
            setLoading(true);
            try {
                const res = await getAllPitches({
                    category: categoryFromUrl,
                    search: searchFromUrl,
                    page: pageFromUrl,
                    limit,
                });

                if (!active) return;

                if (res?.success) {
                    const list = res.data || [];
                    const total = res.total ?? list.length;
                    setPitches(list);
                    setTotalCount(total);
                    setTotalPages(
                        res.totalPages || Math.ceil(total / limit) || 1
                    );
                } else {
                    setPitches([]);
                    setTotalCount(0);
                    setTotalPages(1);
                }
            } catch (err) {
                if (!active) return;
                console.error('Failed to fetch pitches:', err);
                setPitches([]);
                setTotalCount(0);
                setTotalPages(1);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchPitches();
        return () => {
            active = false;
        };
    }, [categoryFromUrl, searchFromUrl, pageFromUrl]);

    // Page Handler
    const handlePageChange = (newPage) => {
        updateUrlParams(selectedCategory, search, newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCategorySelect = (cat) => {
        setSelectedCategory(cat);
        updateUrlParams(cat, search, 1);
    };

    const handleResetFilters = () => {
        setSearch('');
        setSelectedCategory('All');
        router.replace(pathname, { scroll: false });
    };

    const renderStatusBadge = (pitch) => {
        const isLocked = pitch.isFinalized;
        const isExpired =
            pitch.expiresAt && new Date(pitch.expiresAt) < new Date();

        if (isLocked) {
            return (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E2E6EC] bg-[#FAF8F5] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#78350F]">
                    <Lock className="h-3 w-3" /> Locked
                </span>
            );
        }

        if (isExpired) {
            return (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E2E6EC] bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
                    <Clock className="h-3 w-3" /> Expired
                </span>
            );
        }

        return (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#92400E]">
                <CheckCircle2 className="h-3 w-3 text-[#B45309]" /> Active
            </span>
        );
    };

    const hasActiveFilters =
        selectedCategory !== 'All' || searchFromUrl.trim() !== '';

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-4 py-12 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mx-auto mb-10 max-w-3xl text-center">
                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E2E6EC] bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                        <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                        Innovation Hub
                    </span>
                    <h1 className="mb-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl lg:text-5xl">
                        Explore Innovative{' '}
                        <span className="text-[#B45309]">Pitches</span>
                    </h1>
                    <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
                        Discover academic projects, collaborate with peers, or
                        find teams looking for your skills.
                    </p>
                </div>

                {/* Filter & Search Bar */}
                <div className="mb-8 rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-4 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <form
                            onSubmit={(e) => e.preventDefault()}
                            className="relative w-full lg:w-96"
                        >
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
                            <input
                                type="text"
                                placeholder="Search by title, skill or topic..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-9 text-sm text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:outline-none"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#4B5563] hover:bg-[#ECEFF4] hover:text-[#111827]"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </form>

                        <div className="flex flex-wrap items-center gap-2">
                            {CATEGORIES.map((cat) => {
                                const isSelected = selectedCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => handleCategorySelect(cat)}
                                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${isSelected
                                                ? 'border-[#B45309] bg-[#B45309] text-[#FFFFFF]'
                                                : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#374151] hover:border-[#B45309]/40 hover:bg-[#FEF3C7]/60 hover:text-[#92400E]'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Active Filter Summary */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E6EC] pt-3 text-xs text-[#4B5563]">
                        <span>
                            Showing{' '}
                            <strong className="font-semibold text-[#111827] tabular-nums">
                                {loading ? '...' : pitches.length}
                            </strong>{' '}
                            of{' '}
                            <strong className="font-semibold text-[#111827] tabular-nums">
                                {loading ? '...' : totalCount}
                            </strong>{' '}
                            pitches
                            {selectedCategory !== 'All' && (
                                <>
                                    {' '}
                                    in{' '}
                                    <span className="font-semibold text-[#92400E]">
                                        {selectedCategory}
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

                {/* Grid Content */}
                {loading ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className="flex h-64 flex-col justify-between rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6"
                            >
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <div className="h-6 w-24 rounded-md bg-[#F5F7FA]" />
                                        <div className="h-6 w-16 rounded-md bg-[#F5F7FA]" />
                                    </div>
                                    <div className="h-6 w-3/4 rounded bg-[#F5F7FA]" />
                                    <div className="h-4 w-full rounded bg-[#F5F7FA]" />
                                    <div className="h-4 w-5/6 rounded bg-[#F5F7FA]" />
                                </div>
                                <div className="flex justify-between border-t border-[#E2E6EC] pt-4">
                                    <div className="h-4 w-20 rounded bg-[#F5F7FA]" />
                                    <div className="h-4 w-24 rounded bg-[#F5F7FA]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : pitches.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] py-20 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563]">
                            <Filter className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-[#111827]">
                            No pitches found
                        </h3>
                        <p className="mt-1 text-sm text-[#4B5563]">
                            Try adjusting your filter or search criteria.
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
                            {pitches.map((pitch) => {
                                const isExpired =
                                    pitch.expiresAt &&
                                    new Date(pitch.expiresAt) < new Date();

                                return (
                                    <article
                                        key={pitch._id}
                                        className="group relative flex h-full flex-col justify-between overflow-hidden shadow-md rounded-2xl border-t-4 border-[#f38039] bg-[#FFFFFF] p-6 transition-colors hover:border-[#92400E]"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-0 top-0 h-1 transition-colors"
                                        />

                                        <div>
                                            <div className="mb-4 flex items-center justify-between gap-2 pt-1">
                                                <span className="inline-flex items-center rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#92400E]">
                                                    {pitch.category}
                                                </span>
                                                {renderStatusBadge(pitch)}
                                            </div>

                                            <h2 className="mb-2 line-clamp-1 text-xl font-bold tracking-tight text-[#111827] transition-colors group-hover:text-[#B45309]">
                                                {pitch.title}
                                            </h2>

                                            <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                                                {pitch.description}
                                            </p>

                                            {pitch.requiredSkills?.length > 0 && (
                                                <div className="mb-6 flex flex-wrap gap-1.5">
                                                    {pitch.requiredSkills
                                                        .slice(0, 4)
                                                        .map((skill, idx) => (
                                                            <span
                                                                key={`${pitch._id}-${skill}-${idx}`}
                                                                className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2.5 py-0.5 text-[11px] font-medium text-[#374151]"
                                                            >
                                                                {skill}
                                                            </span>
                                                        ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-3 border-t border-[#E2E6EC] pt-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] tabular-nums">
                                                <Users className="h-3.5 w-3.5 text-[#B45309]" />
                                                {pitch.members?.length || 1}{' '}
                                                Member(s)
                                            </span>

                                            {isExpired ? (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="inline-flex cursor-not-allowed items-center gap-1.5 text-xs font-semibold text-[#9CA3AF]"
                                                >
                                                    Expired
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </button>
                                            ) : (
                                                <Link
                                                    href={`/pitches/${pitch._id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                                                >
                                                    View Details
                                                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                </Link>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* Reusable Pagination */}
                        <div className="mt-10">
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
};

// Main Export Wrapped with Suspense boundary
const PitchesPage = () => (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFFFF]" />}>
        <PitchesContent />
    </Suspense>
);

export default PitchesPage;