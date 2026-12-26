export const dynamic = 'force-dynamic';

import React from 'react';
import { getAllPitches } from '@/lib/api/myPitch';
import { getPublicCurriculum } from '@/lib/api/curriculum';
import { getPublicClassroomResources } from '@/lib/api/classroom';
import { getUserList } from '@/lib/api/users';
import { Users, FileText, BookOpen, Layers } from 'lucide-react';
import AdminGrowthAnalyticsClient from '@/components/dashboard/AdminGrowthAnalyticsClient';

const AdminDashboardPage = async () => {
    let totalUsers = 0;
    let totalPitches = 0;
    let totalCurriculum = 0;
    let totalClassroom = 0;
    let latestPitches = [];
    let latestResources = [];
    let rawUsersList = [];
    let combinedResources = [];

    try {
        const usersData = await getUserList();
        rawUsersList =
            usersData?.users ||
            usersData?.data ||
            (Array.isArray(usersData) ? usersData : []);
        totalUsers = usersData?.total || rawUsersList.length || 0;

        const pitchesData = await getAllPitches({ page: 1, limit: 4 });
        totalPitches = pitchesData?.total || pitchesData?.pitches?.length || 0;
        latestPitches = pitchesData?.pitches || pitchesData?.data || [];

        const curriculumData = await getPublicCurriculum('All', 'All', '', 1, 100);
        totalCurriculum =
            curriculumData?.total || curriculumData?.data?.length || 0;
        const curriculumList = (
            curriculumData?.data ||
            curriculumData ||
            []
        ).map((item) => ({
            ...item,
            resourceType: 'Curriculum',
        }));

        const classroomData = await getPublicClassroomResources(
            'All',
            'All',
            'All',
            '',
            1,
            100
        );
        totalClassroom =
            classroomData?.total || classroomData?.data?.length || 0;
        const classroomList = (
            classroomData?.data ||
            classroomData ||
            []
        ).map((item) => ({
            ...item,
            resourceType: 'Classroom',
        }));

        combinedResources = [...curriculumList, ...classroomList];

        const sortedResources = [...combinedResources];
        sortedResources.sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        latestResources = sortedResources.slice(0, 4);
    } catch (error) {
        console.error('Dashboard data fetch error:', error);
    }

    return (
        <div className="mx-auto max-w-350 space-y-6 bg-[#FFFFFF]  text-[#111827]">
            {/* Page Header */}
            <div className="flex flex-col gap-1 border-b border-[#E2E6EC] pb-5">
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                    <span className="text-[#B45309]">Analytics</span> Overview
                </h1>
                <p className="text-xs text-[#4B5563] sm:text-sm">
                    Welcome back! Here is a summary of overall system activities.
                </p>
            </div>

            {/* Quick Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                <StatCard
                    title="TOTAL USERS"
                    count={totalUsers}
                    icon={<Users className="h-5 w-5 text-[#B45309]" />}
                />
                <StatCard
                    title="TOTAL PITCHES"
                    count={totalPitches}
                    icon={<FileText className="h-5 w-5 text-[#B45309]" />}
                />
                <StatCard
                    title="CURRICULUM RESOURCES"
                    count={totalCurriculum}
                    icon={<BookOpen className="h-5 w-5 text-[#92400E]" />}
                />
                <StatCard
                    title="CLASSROOM RESOURCES"
                    count={totalClassroom}
                    icon={<Layers className="h-5 w-5 text-[#78350F]" />}
                />
            </div>

            {/* Analytics Section (Growth Chart) - Dynamic Data Passed */}
            <AdminGrowthAnalyticsClient
                users={rawUsersList}
                resources={combinedResources}
            />

            {/* Tables Section (Latest Pitches & Resources) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Latest Pitches */}
                <div className="flex flex-col rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#E2E6EC] pb-3 sm:mb-6">
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-[#B45309]" />
                            <h2 className="text-sm font-semibold text-[#111827] sm:text-base">
                                Latest Pitches
                            </h2>
                        </div>
                    </div>

                    <div className="block space-y-3.5 md:hidden">
                        {latestPitches.length > 0 ? (
                            latestPitches.map((pitch) => (
                                <div
                                    key={pitch._id || pitch.id}
                                    className="space-y-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4B5563]">
                                            {pitch.category || 'N/A'}
                                        </span>
                                        <span className="rounded-md border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#92400E]">
                                            {pitch.status || 'ACTIVE'}
                                        </span>
                                    </div>
                                    <h3 className="text-sm font-semibold leading-snug text-[#111827]">
                                        {pitch.title}
                                    </h3>
                                </div>
                            ))
                        ) : (
                            <div className="py-6 text-center text-xs text-[#6B7280]">
                                No pitches found
                            </div>
                        )}
                    </div>

                    <div className="hidden w-full overflow-x-auto md:block">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#E2E6EC] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                                    <th className="px-3 py-3">Pitch</th>
                                    <th className="px-3 py-3">Category</th>
                                    <th className="px-3 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E6EC] text-sm">
                                {latestPitches.length > 0 ? (
                                    latestPitches.map((pitch) => (
                                        <tr
                                            key={pitch._id || pitch.id}
                                            className="transition-colors hover:bg-[#FAF8F5]"
                                        >
                                            <td className="max-w-[180px] truncate px-3 py-4 font-medium text-[#111827]">
                                                {pitch.title}
                                            </td>
                                            <td className="px-3 py-4 text-xs font-semibold uppercase text-[#4B5563]">
                                                {pitch.category || 'N/A'}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4">
                                                <span className="rounded-md border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#92400E]">
                                                    {pitch.status || 'ACTIVE'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="py-6 text-center text-[#6B7280]"
                                        >
                                            No pitches found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Latest Resources */}
                <div className="flex flex-col rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#E2E6EC] pb-3 sm:mb-6">
                        <div className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-[#B45309]" />
                            <h2 className="text-sm font-semibold text-[#111827] sm:text-base">
                                Latest Resources
                            </h2>
                        </div>
                    </div>
                    <div className="space-y-3 sm:space-y-3.5">
                        {latestResources.length > 0 ? (
                            latestResources.map((res, index) => (
                                <div
                                    key={res._id || res.id || index}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3.5 transition-colors hover:border-[#92400E]"
                                >
                                    <div className="min-w-0 flex-1">
                                        <h4 className="truncate text-xs font-semibold text-[#111827] sm:text-sm">
                                            {res.title || res.name}
                                        </h4>
                                        <p className="mt-0.5 truncate text-[11px] text-[#6B7280] sm:text-xs">
                                            {res.department || 'CSE'} - Sem{' '}
                                            {res.semester || '1'}
                                        </p>
                                    </div>
                                    <span
                                        className={`whitespace-nowrap rounded-md border px-2 py-1 text-[9px] font-bold uppercase tracking-wider sm:px-2.5 sm:text-[10px] ${
                                            res.resourceType === 'Classroom'
                                                ? 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]'
                                                : 'border-[#78350F]/30 bg-[#F5F7FA] text-[#78350F]'
                                        }`}
                                    >
                                        {res.resourceType}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="py-6 text-center text-xs text-[#6B7280] sm:text-sm">
                                No resources found
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, count, icon }) => (
    <div className="flex items-center justify-between rounded-2xl shadow-md border-t-4 border-[#92400E] bg-[#FAF8F5] p-4 sm:p-6">
        <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] sm:text-[11px]">
                {title}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#111827] sm:mt-1.5 sm:text-3xl">
                {count}
            </h3>
        </div>
        <div className="ml-3 shrink-0 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-2.5 sm:p-3">
            {icon}
        </div>
    </div>
);

export default AdminDashboardPage;