/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
    Sparkles,
    ArrowRight,
    FolderGit2,
    CheckCircle2,
    Clock,
    Users,
    Tag,
} from 'lucide-react';

const FALLBACK_PITCHES = [
    {
        _id: '1',
        title: 'AI-Powered Smart Campus Navigator',
        category: 'Artificial Intelligence',
        status: 'Approved',
        members: [{}, {}, {}, {}],
    },
    {
        _id: '2',
        title: 'UniHub Decentralized Credential Verification',
        category: 'Blockchain',
        status: 'In Progress',
        members: [{}, {}, {}],
    },
    {
        _id: '3',
        title: 'Automated Thesis Allocation & Supervision System',
        category: 'Web Application',
        status: 'Completed',
        members: [{}, {}, {}, {}, {}],
    },
];

const CARD_SURFACES = ['bg-[#FFFFFF]', 'bg-[#ECEFF4]', 'bg-[#FAF8F5]'];
const AVATAR_SURFACES = [
    'bg-[#FEF3C7] text-[#92400E] border-[#FFFFFF]',
    'bg-[#FFFFFF] text-[#111827] border-[#ECEFF4]',
    'bg-[#F5F7FA] text-[#78350F] border-[#FAF8F5]',
];

export default function FeaturedPitchesSection() {
    const sectionRef = useRef(null);
    const [hasEntered, setHasEntered] = useState(false);
    const [pitches, setPitches] = useState([]);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el || hasEntered) return;

        if (typeof IntersectionObserver === 'undefined') {
            setHasEntered(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setHasEntered(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '200px', threshold: 0.01 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [hasEntered]);

    useEffect(() => {
        if (!hasEntered) return;

        let active = true;
        const controller = new AbortController();

        async function loadPitches() {
            try {
                const res = await fetch('/api/home-featured-pitches', {
                    signal: controller.signal,
                });
                if (!res.ok) return;

                const data = await res.json();
                if (!active) return;

                const list = Array.isArray(data?.pitches) ? data.pitches : [];
                setPitches(list);
            } catch (error) {
                if (error?.name !== 'AbortError') {
                    console.error('Failed to fetch featured pitches:', error);
                }
            }
        }

        loadPitches();

        return () => {
            active = false;
            controller.abort();
        };
    }, [hasEntered]);

    const displayPitches = pitches.length > 0 ? pitches : FALLBACK_PITCHES;

    return (
        <section
            ref={sectionRef}
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-root)] py-20 text-[var(--text-primary)] lg:py-24"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                        <div className="mb-3.5 inline-flex items-center gap-2 rounded-full bg-[var(--badge-highlight-bg)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--badge-highlight-text)]">
                            <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" />
                            <span>Featured Innovations</span>
                        </div>

                        <h2 className="mb-2.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                            Featured{' '}
                            <span className="text-[var(--accent-primary)]">
                                Project Pitches
                            </span>
                        </h2>

                        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                            Discover innovative academic projects and ideas
                            created by the UniHub community.
                        </p>
                    </div>

                    <Link
                        href="/pitches"
                        className="group relative inline-flex shrink-0 items-center gap-2 self-start py-1 text-[12px] font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)] md:self-auto"
                    >
                        <span className="relative">
                            View All Pitches
                            <span className="absolute -bottom-0.5 left-0 h-[1px] w-0 bg-[var(--accent-primary)] transition-all duration-300 ease-out group-hover:w-full" />
                        </span>
                        <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {displayPitches.map((pitch, index) => {
                        const isApproved = pitch.status === 'Approved';
                        const isCompleted = pitch.status === 'Completed';

                        const statusStyle = isApproved
                            ? 'text-[#92400E] bg-[#FEF3C7] border-[#E2E6EC]'
                            : isCompleted
                                ? 'text-[#111827] bg-[#FFFFFF] border-[#D1D5DB]'
                                : 'text-[#991B1B] bg-[#FEF2F2] border-[#E2E6EC]';

                        const StatusIcon =
                            isApproved || isCompleted ? CheckCircle2 : Clock;

                        const memberCount = Array.isArray(pitch.members)
                            ? pitch.members.length
                            : Array.isArray(pitch.teamMembers)
                                ? pitch.teamMembers.length
                                : pitch.memberCount ||
                                pitch.membersCount ||
                                1;

                        const surfaceClass =
                            CARD_SURFACES[index % CARD_SURFACES.length];
                        const avatarClass =
                            AVATAR_SURFACES[index % AVATAR_SURFACES.length];

                        return (
                            <article
                                key={pitch._id || index}
                                className={`group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] ${surfaceClass} p-6 transition-colors`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-section)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--badge-text)]">
                                            <Tag className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                                            <span className="truncate">
                                                {pitch.category || 'General'}
                                            </span>
                                        </span>

                                        <span
                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${statusStyle}`}
                                        >
                                            <StatusIcon className="h-3 w-3" />
                                            {pitch.status || 'Pending'}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-start gap-3.5">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--badge-highlight-bg)] text-[var(--accent-primary)]">
                                            <FolderGit2 className="h-4 w-4" />
                                        </div>

                                        <h3 className="line-clamp-2 text-md font-bold leading-snug tracking-tight text-[var(--text-primary)]">
                                            {pitch.title}
                                        </h3>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <div className="flex -space-x-2 shrink-0">
                                            {Array.from({
                                                length: Math.min(memberCount, 4),
                                            }).map((_, i) => (
                                                <span
                                                    key={i}
                                                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${avatarClass}`}
                                                >
                                                    <Users className="h-3 w-3" />
                                                </span>
                                            ))}

                                            {memberCount > 4 && (
                                                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg-root)] bg-[var(--bg-section-alt)] text-[10px] font-bold text-[var(--text-secondary)]">
                                                    +{memberCount - 4}
                                                </span>
                                            )}
                                        </div>

                                        <div className="min-w-0 leading-tight">
                                            <p className="truncate text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                                                {memberCount}{' '}
                                                {memberCount === 1
                                                    ? 'Member'
                                                    : 'Members'}
                                            </p>
                                            <p className="truncate text-[11px] text-[var(--text-secondary)]">
                                                Project Team
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/pitches/${pitch._id || '#'}`}
                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-primary-hover)]"
                                    >
                                        <span>Details</span>
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-9 flex justify-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-section)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                        Showing the latest featured innovations
                    </div>
                </div>
            </div>
        </section>
    );
}