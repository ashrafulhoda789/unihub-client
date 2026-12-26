/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useState, useEffect } from 'react';
import {
    Layers,
    BookOpen,
    FileText,
    Users,
    ArrowRight,
    Clock,
    CheckCircle2,
    XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { getPitchForSpecificUser } from '@/lib/api/myPitch';
import { getResources } from '@/lib/api/curriculum';
import { getClassroomResources } from '@/lib/api/classroom';
import { getUserJoinRequests } from '@/lib/api/joinRequest';
import { useSession } from '@/lib/auth-client';

function getStatusBadgeStyle(status) {
    switch (status) {
        case 'APPROVED':
            return 'border border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]';
        case 'REJECTED':
            return 'border border-[#E2E6EC] bg-[#FEF2F2] text-[#991B1B]';
        default:
            return 'border border-[#D1D5DB] bg-[#F5F7FA] text-[#4B5563]';
    }
}

export default function FacultyDashboardPage() {
    const [stats, setStats] = useState({
        pitches: 0,
        curriculums: 0,
        classroomResources: 0,
    });
    const [joinRequests, setJoinRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const { data: session, isPending } = useSession();

    const userId = session?.user?._id || session?.user?.id;
    const userEmail = session?.user?.email;

    useEffect(() => {
        let active = true;

        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                const [pitchRes, curriculumRes, classroomRes, joinReqRes] =
                    await Promise.all([
                        getPitchForSpecificUser(userId),
                        getResources(userEmail),
                        getClassroomResources(userEmail),
                        getUserJoinRequests(userId, { limit: 5 }),
                    ]);

                if (!active) return;

                const pitchesList = pitchRes?.data || pitchRes || [];
                const curriculumsList =
                    curriculumRes?.data || curriculumRes?.resources || [];
                const classroomList =
                    classroomRes?.data || classroomRes?.resources || [];
                const requestsList =
                    joinReqRes?.data || joinReqRes?.requests || [];

                setStats({
                    pitches: Array.isArray(pitchesList) ? pitchesList.length : 0,
                    curriculums: Array.isArray(curriculumsList)
                        ? curriculumsList.length
                        : 0,
                    classroomResources: Array.isArray(classroomList)
                        ? classroomList.length
                        : 0,
                });

                setJoinRequests(Array.isArray(requestsList) ? requestsList : []);
            } catch (error) {
                if (!active) return;
                console.error('Error loading dashboard data:', error);
            } finally {
                if (active) setLoading(false);
            }
        };

        if (userId && userEmail) {
            fetchDashboardData();
        } else if (!isPending) {
            setLoading(false);
        }

        return () => {
            active = false;
        };
    }, [userId, userEmail, isPending]);

    const statCards = [
        {
            label: 'Total Assigned Pitches',
            value: stats.pitches,
            icon: Layers,
            topBar: 'bg-[#D97706]',
            iconBg: 'bg-[#FEF3C7] text-[#B45309]',
            valueColor: 'text-[#111827]',
        },
        {
            label: 'Created Curriculum',
            value: stats.curriculums,
            icon: BookOpen,
            topBar: 'bg-[#B45309]',
            iconBg: 'bg-[#FAF8F5] text-[#92400E]',
            valueColor: 'text-[#92400E]',
        },
        {
            label: 'Classroom Resources',
            value: stats.classroomResources,
            icon: FileText,
            topBar: 'bg-[#78350F]',
            iconBg: 'bg-[#FEF3C7] text-[#78350F]',
            valueColor: 'text-[#78350F]',
        },
    ];

    return (
        <div className="mx-auto max-w-350 space-y-8 bg-[#FFFFFF] text-[#111827] ">
            {/* Header Section */}
            <div className="relative overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1"
                />
                <h1 className="pt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                    Faculty <span className="text-[#B45309]">Dashboard</span>
                </h1>
                <p className="mt-1 text-xs text-[#4B5563] sm:text-sm">
                    Welcome back! Here is a summary of your assigned activities and student requests.
                </p>
            </div>

            {/* Stat Cards Section */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="relative flex items-center justify-between overflow-hidden rounded-2xl shadow-md border-t-4 border-[#fe7520] bg-[#FFFFFF] p-5 transition-colors hover:border-[#92400E]"
                        >
                            <span
                                aria-hidden="true"
                                className={`absolute inset-x-0 top-0 h-1 `}
                            />
                            <div className="space-y-1 pt-1">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    {card.label}
                                </p>
                                <h3
                                    className={`text-2xl font-bold tabular-nums sm:text-3xl ${card.valueColor}`}
                                >
                                    {loading ? '...' : card.value}
                                </h3>
                            </div>
                            <div
                                className={`mt-1 rounded-xl border border-[#E2E6EC] p-3 ${card.iconBg}`}
                            >
                                <Icon className="h-6 w-6" />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Join Requests Section */}
            <section className="relative space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 sm:p-6">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 "
                />

                <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                            <Users className="h-4 w-4" />
                        </div>
                        <h2 className="text-sm font-bold tracking-wide text-[#111827] sm:text-base">
                            Recent Join Request Status
                        </h2>
                    </div>
                    <Link
                        href="/dashboard/faculty/faculty-pitch-request"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] transition-colors hover:text-[#92400E]"
                    >
                        View All <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] py-10 text-center text-xs font-medium text-[#6B7280]">
                        Loading join requests...
                    </div>
                ) : joinRequests.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] py-10 text-center text-xs text-[#6B7280]">
                        No recent join requests found.
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden overflow-x-auto rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] md:block">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="border-b border-[#E2E6EC] bg-[#F5F7FA] text-[10px] font-bold uppercase tracking-wider text-[#4B5563]">
                                    <tr>
                                        <th className="px-4 py-3">Pitch</th>
                                        <th className="px-4 py-3">Category</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E6EC]">
                                    {joinRequests.map((req, idx) => {
                                        const status = (
                                            req.status || 'PENDING'
                                        ).toUpperCase();
                                        const pitchId =
                                            typeof req.pitchId === 'object'
                                                ? req.pitchId?._id || req.pitchId?.id
                                                : req.pitchId;

                                        return (
                                            <tr
                                                key={req._id || idx}
                                                className="transition-colors hover:bg-[#FAF8F5]"
                                            >
                                                <td className="px-4 py-3.5 font-semibold text-[#111827]">
                                                    {req.pitchTitle ||
                                                        req.title ||
                                                        req.pitchId?.title ||
                                                        'Untitled Pitch'}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs font-medium uppercase text-[#4B5563]">
                                                    {req.category || 'General'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${getStatusBadgeStyle(status)}`}
                                                    >
                                                        {status === 'APPROVED' && (
                                                            <CheckCircle2 className="h-3 w-3" />
                                                        )}
                                                        {status === 'REJECTED' && (
                                                            <XCircle className="h-3 w-3" />
                                                        )}
                                                        {status === 'PENDING' && (
                                                            <Clock className="h-3 w-3" />
                                                        )}
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    {pitchId ? (
                                                        <Link
                                                            href={`/pitches/${pitchId}`}
                                                            className="inline-flex items-center rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/60 hover:text-[#92400E]"
                                                        >
                                                            Details
                                                        </Link>
                                                    ) : (
                                                        <span className="text-xs text-[#9CA3AF]">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card Layout View */}
                        <div className="grid grid-cols-1 gap-3 md:hidden">
                            {joinRequests.map((req, idx) => {
                                const status = (
                                    req.status || 'PENDING'
                                ).toUpperCase();
                                const pitchId =
                                    typeof req.pitchId === 'object'
                                        ? req.pitchId?._id || req.pitchId?.id
                                        : req.pitchId;

                                return (
                                    <div
                                        key={req._id || idx}
                                        className="space-y-3 rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#92400E]">
                                                    {req.category || 'General'}
                                                </span>
                                                <h3 className="mt-0.5 text-sm font-bold text-[#111827]">
                                                    {req.pitchTitle ||
                                                        req.title ||
                                                        req.pitchId?.title ||
                                                        'Untitled Pitch'}
                                                </h3>
                                            </div>
                                            <span
                                                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${getStatusBadgeStyle(status)}`}
                                            >
                                                {status === 'APPROVED' && (
                                                    <CheckCircle2 className="h-2.5 w-2.5" />
                                                )}
                                                {status === 'REJECTED' && (
                                                    <XCircle className="h-2.5 w-2.5" />
                                                )}
                                                {status === 'PENDING' && (
                                                    <Clock className="h-2.5 w-2.5" />
                                                )}
                                                {status}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2.5">
                                            <span className="text-[11px] text-[#6B7280]">
                                                Request Status
                                            </span>
                                            {pitchId ? (
                                                <Link
                                                    href={`/pitches/${pitchId}`}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]/60 hover:text-[#92400E]"
                                                >
                                                    View Details{' '}
                                                    <ArrowRight className="h-3 w-3" />
                                                </Link>
                                            ) : (
                                                <span className="text-xs text-[#9CA3AF]">
                                                    —
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}