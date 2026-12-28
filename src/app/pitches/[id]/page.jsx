import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { ArrowLeft, Users, Calendar, Clock, Code, Lock, Layers } from 'lucide-react';
import { getPitchById } from '@/lib/api/myPitch';
import { auth } from '@/lib/auth'; // Adjust to your BetterAuth server instance if needed
import JoinRequestForm from '@/components/modals/pitchModal/JoinRequestForm';

const AVATAR_STYLES = [
    'bg-[#B45309] text-[#FFFFFF]',
    'bg-[#78350F] text-[#FEF3C7]',
    'bg-[#1D2026] text-[#FFFFFF]',
    'bg-[#92400E] text-[#FFFFFF]',
];

async function getInitialJoinRequestStatus(pitchId, userId, pitchMembers) {
    if (!userId) return null;

    const isMember = Array.isArray(pitchMembers)
        ? pitchMembers.some(
              (m) => String(m?.userId || m?._id || m?.id || '') === String(userId)
          )
        : false;

    if (isMember) return 'accepted';

    const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        'http://localhost:3000';

    try {
        const res = await fetch(
            `${baseUrl}/api/pitches/${pitchId}/join-request/status?userId=${encodeURIComponent(userId)}`,
            {
                cache: 'no-store',
                headers: process.env.INTERNAL_API_SECRET
                    ? {
                          'x-internal-secret': process.env.INTERNAL_API_SECRET,
                          'x-user-id': String(userId),
                      }
                    : { 'x-user-id': String(userId) },
            }
        );
        if (!res.ok) return null;
        const data = await res.json();
        return data?.status || null;
    } catch {
        return null;
    }
}

const PitchDetailPage = async ({ params }) => {
    const { id } = await params;

    let pitch = null;
    try {
        const res = await getPitchById(id);
        pitch = res?._id ? res : res?.data;
    } catch (err) {
        console.error('Error fetching pitch detail on server:', err);
    }

    if (!pitch) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFFFF] px-4 text-[#111827]">
                <div className="w-full max-w-md rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-8 text-center shadow-[0_10px_30px_rgba(17,24,39,0.05)]">
                    <h2 className="mb-2 text-2xl font-bold tracking-tight text-[#111827]">
                        Pitch Not Found
                    </h2>
                    <p className="mb-6 text-sm text-[#4B5563]">
                        The requested pitch could not be found or may have been removed.
                    </p>
                    <Link
                        href="/pitches"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Pitches
                    </Link>
                </div>
            </div>
        );
    }

    const isLocked = pitch.isFinalized === true;

    let currentUserId = null;
    try {
        const session = await auth.api.getSession({ headers: await headers() });
        currentUserId = session?.user?.id || session?.user?._id || null;
    } catch {
        currentUserId = null;
    }

    const initialStatus = await getInitialJoinRequestStatus(
        id,
        currentUserId,
        pitch.members
    );

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <Link
                    href="/pitches"
                    className="group relative mb-6 inline-flex items-center gap-2 py-1 text-xs font-semibold text-[#4B5563] transition-colors hover:text-[#B45309]"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    <span className="relative">
                        Back to all pitches
                        <span className="absolute -bottom-0.5 left-0 h-[2px] w-0 bg-[#B45309] transition-all duration-300 ease-out group-hover:w-full" />
                    </span>
                </Link>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    {/* Left Column (Main Details) */}
                    <div className="space-y-6 lg:col-span-8">
                        {/* Header Card */}
                        <article className="relative overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6 shadow-[0_10px_28px_rgba(17,24,39,0.05)] sm:p-8">
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-[3px] bg-[#D97706]"
                            />

                            <div className="mb-4 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                                    <Layers className="h-3.5 w-3.5 text-[#B45309]" />
                                    {pitch.category}
                                </span>

                                {isLocked ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                                        <Lock className="h-3 w-3 text-[#4B5563]" /> LOCKED
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center rounded-md border border-[#E2E6EC] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                                        {pitch.status || 'Active'}
                                    </span>
                                )}
                            </div>

                            <h1 className="mb-6 text-2xl font-bold tracking-tight text-[#111827] sm:text-[32px] sm:leading-[1.2]">
                                {pitch.title}
                            </h1>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-4 py-3 text-xs text-[#4B5563]">
                                    <Calendar className="h-4 w-4 shrink-0 text-[#B45309]" />
                                    <span>
                                        Posted:{' '}
                                        <strong className="font-bold text-[#111827]">
                                            {pitch.createdAt
                                                ? new Date(pitch.createdAt).toLocaleDateString()
                                                : 'N/A'}
                                        </strong>
                                    </span>
                                </div>
                                <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-4 py-3 text-xs text-[#4B5563]">
                                    <Clock className="h-4 w-4 shrink-0 text-[#B45309]" />
                                    <span>
                                        Expires:{' '}
                                        <strong className="font-bold text-[#111827]">
                                            {pitch.expiresAt
                                                ? new Date(pitch.expiresAt).toLocaleDateString()
                                                : 'N/A'}
                                        </strong>
                                    </span>
                                </div>
                            </div>
                        </article>

                        {/* Project Description Card */}
                        <section className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(17,24,39,0.03)] sm:p-7">
                            <h2 className="mb-4 text-base font-bold text-[#111827]">
                                Project Description
                            </h2>
                            <div className="rounded-xl bg-[#F5F7FA] px-5 py-4">
                                <p className="whitespace-pre-line text-sm leading-relaxed text-[#4B5563]">
                                    {pitch.description}
                                </p>
                            </div>
                        </section>

                        {/* Required Tech Stack Card */}
                        <section className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(17,24,39,0.03)] sm:p-7">
                            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#111827]">
                                <Code className="h-4 w-4 text-[#B45309]" />
                                Required Tech Stack
                            </h2>
                            <div className="flex flex-wrap gap-2.5">
                                {pitch.requiredSkills?.length > 0 ? (
                                    pitch.requiredSkills.map((skill, idx) => (
                                        <span
                                            key={`${skill}-${idx}`}
                                            className="rounded-lg border border-[#E2E6EC] bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-medium text-[#374151]"
                                        >
                                            {skill}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs italic text-[#6B7280]">
                                        No specific skills listed.
                                    </span>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-6 lg:col-span-4">
                        {/* Recruitment Lock / Join Request Card */}
                        <div className="relative overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] shadow-[0_10px_28px_rgba(17,24,39,0.05)]">
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-[3px] bg-[#D97706]"
                            />
                            <JoinRequestForm
                                pitchId={id}
                                isFinalized={isLocked}
                                requiredSkills={pitch.requiredSkills || []}
                                initialStatus={initialStatus}
                            />
                        </div>

                        {/* Current Team Card */}
                        <section className="rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                                    <Users className="h-4 w-4 text-[#111827]" />
                                    Current Team
                                </h2>
                                <span className="rounded-md bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E] tabular-nums">
                                    {pitch.members?.length || 0}
                                </span>
                            </div>

                            <div className="space-y-3">
                                {pitch.members && pitch.members.length > 0 ? (
                                    pitch.members.map((m, idx) => {
                                        const memberName =
                                            m.name ||
                                            m.userName ||
                                            m.applicantName ||
                                            m.user?.name ||
                                            'Team Member';
                                        const avatarClass =
                                            AVATAR_STYLES[idx % AVATAR_STYLES.length];

                                        return (
                                            <div
                                                key={m._id || m.id || idx}
                                                className="flex items-center gap-3 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-3"
                                            >
                                                <div
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarClass}`}
                                                >
                                                    {memberName.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-bold text-[#111827]">
                                                        {memberName}
                                                    </p>
                                                    <p className="truncate text-[11px] font-medium text-[#4B5563]">
                                                        {m.roleInTeam || m.role || 'Member'}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-4 text-xs italic text-[#6B7280]">
                                        No members joined yet.
                                    </p>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PitchDetailPage;