/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import CurriculumCard from './CurriculumCard';
import ClassroomCard from './ClassroomCard';
import CurriculumModal from './CurriculumModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import Pagination from '@/components/common/Pagination';
import { addCurriculumResource, updateResources, deleteResources } from '@/lib/action/curriculum';
import { getClassroomResources } from '@/lib/api/classroom';
import {
    addClassroomResource,
    updateClassroomResource,
    deleteClassroomResource,
} from '@/lib/action/classroom';
import { BookCopy, Search, Filter, GraduationCap, LayoutGrid } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { getResources } from '@/lib/api/curriculum';

const SEMESTERS = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const DEPARTMENTS = ['CSE', 'EEE', 'ECE', 'Civil'];
const CLASSROOM_CATEGORIES = [
    { id: 'All', label: 'All Categories' },
    { id: 'book', label: 'Book' },
    { id: 'mid', label: 'Midterm Exam' },
    { id: 'final', label: 'Final Exam' },
];

function CurriculumContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const activeTab = searchParams.get('tab') || 'curriculum';
    const selectedDept = searchParams.get('department') || 'CSE';
    const selectedSemester = searchParams.get('semester') || 'All';
    const selectedCategory = searchParams.get('category') || 'All';
    const searchQuery = searchParams.get('q') || '';
    const pageFromUrl = parseInt(searchParams.get('page'), 10) || 1;
    const limit = 9;

    const [resources, setResources] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState(searchQuery);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedResource, setSelectedResource] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const { data: session } = useSession();
    const userEmail = session?.user?.email;

    const updateQueryParams = useCallback(
        (key, value, resetPage = false) => {
            const params = new URLSearchParams(searchParams.toString());

            if (value && value !== 'All' && value.trim() !== '') {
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

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== searchQuery) {
                updateQueryParams('q', searchInput, true);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput, searchQuery, updateQueryParams]);

    useEffect(() => {
        setSearchInput(searchQuery);
    }, [searchQuery]);

    const loadResources = useCallback(async () => {
        if (!userEmail) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            let res;
            if (activeTab === 'classroom') {
                res = await getClassroomResources(
                    userEmail,
                    selectedDept,
                    selectedSemester,
                    selectedCategory,
                    searchQuery,
                    pageFromUrl,
                    limit
                );
            } else {
                res = await getResources(
                    userEmail,
                    selectedDept,
                    selectedSemester,
                    searchQuery,
                    pageFromUrl,
                    limit
                );
            }

            if (res?.data) {
                setResources(res.data);
                setTotalPages(
                    res.totalPages ||
                        Math.ceil((res.total || res.data.length) / limit) ||
                        1
                );
            } else {
                setResources([]);
                setTotalPages(1);
            }
        } catch (error) {
            console.error('Failed to fetch resources:', error);
            setResources([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [
        userEmail,
        activeTab,
        selectedDept,
        selectedSemester,
        selectedCategory,
        searchQuery,
        pageFromUrl,
        limit,
    ]);

    useEffect(() => {
        loadResources();
    }, [loadResources]);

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

    const handleFormSubmit = async (formData) => {
        setSubmitting(true);
        try {
            const payload = { ...formData, uploadedBy: userEmail };
            const isClassroom =
                formData.targetType === 'classroom' || activeTab === 'classroom';

            if (isClassroom) {
                if (selectedResource) {
                    await updateClassroomResource(selectedResource._id, payload);
                } else {
                    await addClassroomResource(payload);
                }
            } else {
                if (selectedResource) {
                    await updateResources(selectedResource._id, payload);
                } else {
                    await addCurriculumResource(payload);
                }
            }

            setIsModalOpen(false);
            setSelectedResource(null);
            loadResources();
        } catch (error) {
            console.error('Action failed:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (resource) => {
        setSelectedResource(resource);
        setIsModalOpen(true);
    };

    const handleDelete = (id, title) => {
        setItemToDelete({ id, title });
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        setIsDeleting(true);
        try {
            if (activeTab === 'classroom') {
                await deleteClassroomResource(itemToDelete.id);
            } else {
                await deleteResources(itemToDelete.id);
            }
            loadResources();
            setIsDeleteModalOpen(false);
            setItemToDelete(null);
        } catch (error) {
            console.error('Delete failed:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="box-border mx-auto w-full max-w-350 space-y-4 overflow-x-hidden bg-[#FFFFFF] text-[#111827] sm:space-y-6 ">
            {/* Header */}
            <div className="box-border w-full rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 sm:p-6">
                <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                            Academic <span className="text-[#B45309]">Resources</span>
                        </h1>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                            Manage curriculum materials and classroom exam resources in one place.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedResource(null);
                            setIsModalOpen(true);
                        }}
                        className="w-full shrink-0 rounded-xl bg-[#B45309] px-4 py-2.5 text-center text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:w-auto sm:px-5 sm:text-sm"
                    >
                        + Add New Resource
                    </button>
                </div>
            </div>

            {/* TAB SWITCHER - Flat Pill Design */}
            <div className="flex w-full gap-2 rounded-2xl border border-[#eaece2] bg-[#F5F7FA] p-1.5">
                <button
                    type="button"
                    onClick={() => {
                        const params = new URLSearchParams(searchParams.toString());
                        params.set('tab', 'curriculum');
                        params.delete('category');
                        params.delete('page');
                        router.replace(`${pathname}?${params.toString()}`, {
                            scroll: false,
                        });
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        activeTab === 'curriculum'
                            ? 'bg-[#B45309] text-[#FFFFFF]'
                            : 'text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]'
                    }`}
                >
                    <BookCopy size={16} />
                    <span>Curriculum</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        const params = new URLSearchParams(searchParams.toString());
                        params.set('tab', 'classroom');
                        params.delete('page');
                        router.replace(`${pathname}?${params.toString()}`, {
                            scroll: false,
                        });
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        activeTab === 'classroom'
                            ? 'bg-[#B45309] text-[#FFFFFF]'
                            : 'text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]'
                    }`}
                >
                    <GraduationCap size={16} />
                    <span>Classroom</span>
                </button>
            </div>

            {/* Filter and Search Container */}
            <div className="box-border w-full space-y-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:p-6">
                {/* Department + Search */}
                <div className="flex w-full flex-col items-stretch justify-between gap-4 lg:flex-row">
                    {/* Department Filter */}
                    <div className="flex w-full min-w-0 items-center gap-2 lg:w-auto">
                        <div className="flex shrink-0 items-center gap-2 text-[#4B5563]">
                            <Filter size={16} className="text-[#B45309]" />
                            <span className="hidden text-xs font-semibold uppercase tracking-wider sm:inline">
                                Dept:
                            </span>
                        </div>
                        <div className="scrollbar-none w-full overflow-x-auto lg:w-auto">
                            <div className="inline-flex min-w-max gap-1.5 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-1">
                                {DEPARTMENTS.map((dept) => (
                                    <button
                                        type="button"
                                        key={dept}
                                        onClick={() =>
                                            updateQueryParams('department', dept, true)
                                        }
                                        className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:py-2 ${
                                            selectedDept === dept
                                                ? 'bg-[#B45309] text-[#FFFFFF]'
                                                : 'text-[#4B5563] hover:bg-[#F5F7FA] hover:text-[#111827]'
                                        }`}
                                    >
                                        {dept}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Search Input Box */}
                    <div className="relative w-full shrink-0 lg:w-80">
                        <Search
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
                            size={18}
                        />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search course code, name or title..."
                            className="box-border w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-xs text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] sm:text-sm"
                        />
                    </div>
                </div>

                {/* Classroom Category */}
                {activeTab === 'classroom' && (
                    <div className="box-border w-full border-t border-[#E2E6EC] pt-4">
                        <div className="flex w-full flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-2 text-[#4B5563]">
                                <LayoutGrid size={16} className="text-[#B45309]" />
                                <span className="text-xs font-semibold uppercase tracking-wider">
                                    Category:
                                </span>
                            </div>
                            <div className="relative w-full sm:w-64">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) =>
                                        updateQueryParams('category', e.target.value, true)
                                    }
                                    className="box-border w-full cursor-pointer appearance-none rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#111827] outline-none transition-colors focus:border-[#B45309] sm:text-sm"
                                >
                                    {CLASSROOM_CATEGORIES.map((cat) => (
                                        <option
                                            key={cat.id}
                                            value={cat.id}
                                            className="bg-[#FFFFFF] text-[#111827]"
                                        >
                                            {cat.label}
                                        </option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Semester Filter */}
                <div className="box-border w-full border-t border-[#E2E6EC] pt-4">
                    <div className="flex w-full flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                            Filter by Semester
                        </span>
                        <div className="relative w-full sm:w-64">
                            <select
                                value={selectedSemester}
                                onChange={(e) =>
                                    updateQueryParams('semester', e.target.value, true)
                                }
                                className="box-border w-full cursor-pointer appearance-none rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#111827] outline-none transition-colors focus:border-[#B45309] sm:text-sm"
                            >
                                {SEMESTERS.map((sem) => (
                                    <option
                                        key={sem}
                                        value={sem}
                                        className="bg-[#FFFFFF] text-[#111827]"
                                    >
                                        {sem === 'All'
                                            ? 'All Semesters'
                                            : `${sem} Semester`}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]">
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* List and Pagination */}
            {loading ? (
                <div className="py-20 text-center text-sm font-medium text-[#4B5563]">
                    Loading your resources...
                </div>
            ) : resources.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#FAF8F5] p-6 py-16 text-center sm:p-8">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                        <BookCopy />
                    </div>
                    <p className="text-base font-semibold text-[#111827] sm:text-lg">
                        No {activeTab} resources found.
                    </p>
                    <p className="mt-1 text-xs text-[#6B7280]">
                        Try adjusting your filters or click + Add New Resource to upload.
                    </p>
                </div>
            ) : (
                <div className="w-full space-y-6">
                    <div className="grid w-full grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {resources.map((item) =>
                            activeTab === 'classroom' ? (
                                <ClassroomCard
                                    key={item._id}
                                    item={item}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            ) : (
                                <CurriculumCard
                                    key={item._id}
                                    item={item}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            )
                        )}
                    </div>

                    <Pagination
                        currentPage={pageFromUrl}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </div>
            )}

            {/* Shared Modal */}
            <CurriculumModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedResource(null);
                }}
                onSubmit={handleFormSubmit}
                initialData={
                    selectedResource
                        ? { ...selectedResource, targetType: activeTab }
                        : null
                }
                isSubmitting={submitting}
            />

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title={itemToDelete?.title}
                isDeleting={isDeleting}
            />
        </div>
    );
}

export default function CurriculumView() {
    return (
        <Suspense
            fallback={
                <div className="bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
                    Loading curriculum view...
                </div>
            }
        >
            <CurriculumContent />
        </Suspense>
    );
}