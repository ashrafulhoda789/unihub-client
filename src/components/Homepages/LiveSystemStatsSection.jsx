/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useRef, useState } from 'react';
import {
    Users,
    FolderGit2,
    BookOpen,
    UserCheck,
    Sparkles,
    ArrowUpRight,
    Activity,
} from 'lucide-react';

const DEFAULT_COUNTS = {
    totalUsers: 120,
    totalPitches: 45,
    totalResources: 85,
    activeSupervisions: 33,
};

export default function LiveSystemStatsSection() {
    const sectionRef = useRef(null);
    const [hasEntered, setHasEntered] = useState(false);
    const [counts, setCounts] = useState(DEFAULT_COUNTS);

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

        async function loadStats() {
            try {
                const res = await fetch('/api/home-stats', {
                    signal: controller.signal,
                });
                if (!res.ok) return;

                const data = await res.json();
                if (!active) return;

                setCounts({
                    totalUsers: data?.totalUsers ?? DEFAULT_COUNTS.totalUsers,
                    totalPitches:
                        data?.totalPitches ?? DEFAULT_COUNTS.totalPitches,
                    totalResources:
                        data?.totalResources ?? DEFAULT_COUNTS.totalResources,
                    activeSupervisions:
                        data?.activeSupervisions ??
                        DEFAULT_COUNTS.activeSupervisions,
                });
            } catch (error) {
                if (error?.name !== 'AbortError') {
                    console.error('Failed to fetch system stats:', error);
                }
            }
        }

        loadStats();

        return () => {
            active = false;
            controller.abort();
        };
    }, [hasEntered]);

    const stats = [
        {
            icon: Users,
            count: `${counts.totalUsers}+`,
            label: 'Registered Users',
            description:
                'Students, faculty members and academic contributors',
            tag: 'Community',
            progressWidth: 'w-[82%]',
            cardSurface: 'bg-[#FFFFFF]',
            iconBox: 'bg-[#FEF3C7] border-[#E2E6EC] text-[#92400E]',
            barColor: 'bg-[#B45309]',
        },
        {
            icon: FolderGit2,
            count: `${counts.totalPitches}+`,
            label: 'Project Pitches',
            description:
                'Ideas, proposals and collaborative project workflows',
            tag: 'Innovation',
            progressWidth: 'w-[70%]',
            cardSurface: 'bg-[#ECEFF4]',
            iconBox: 'bg-[#FFFFFF] border-[#D1D5DB] text-[#111827]',
            barColor: 'bg-[#374151]',
        },
        {
            icon: BookOpen,
            count: `${counts.totalResources}+`,
            label: 'Academic Resources',
            description:
                'Learning materials, syllabi, notes and classroom docs',
            tag: 'Learning',
            progressWidth: 'w-[88%]',
            cardSurface: 'bg-[#FAF8F5]',
            iconBox: 'bg-[#FFFFFF] border-[#E2E6EC] text-[#78350F]',
            barColor: 'bg-[#78350F]',
        },
        {
            icon: UserCheck,
            count: `${counts.activeSupervisions}+`,
            label: 'Active Supervisions',
            description:
                'Mentorships, project reviews and ongoing guidance',
            tag: 'Mentorship',
            progressWidth: 'w-[76%]',
            cardSurface: 'bg-[#FEF2F2]',
            iconBox: 'bg-[#FFFFFF] border-[#E2E6EC] text-[#991B1B]',
            barColor: 'bg-[#991B1B]',
        },
    ];

    return (
        <section
            ref={sectionRef}
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-section)] py-20 text-[var(--text-primary)] lg:py-24"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto mb-14 max-w-3xl text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--badge-highlight-bg)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--badge-highlight-text)]">
                        <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        <span>Platform Impact</span>
                    </div>

                    <h2 className="mb-3.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                        Live System{' '}
                        <span className="text-[var(--accent-primary)]">
                            Statistics
                        </span>
                    </h2>

                    <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                        Real-time metrics showcasing engagement, collaboration
                        and academic growth across UniHub.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => {
                        const IconComponent = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className={`group flex min-h-[300px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] ${stat.cardSurface} p-6 transition-colors sm:p-7`}
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-3">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-xl border ${stat.iconBox}`}
                                        >
                                            <IconComponent className="h-5 w-5" />
                                        </div>

                                        <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--badge-highlight-bg)] px-3 py-1">
                                            <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                                            <span className="text-[10px] font-bold tracking-widest text-[var(--badge-highlight-text)]">
                                                LIVE
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-7">
                                        <div className="mb-1 flex items-end gap-1.5">
                                            <h3 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-5xl">
                                                {stat.count}
                                            </h3>
                                            <ArrowUpRight className="mb-1.5 h-5 w-5 text-[var(--text-secondary)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                                        </div>

                                        <h4 className="mb-2 text-lg font-bold text-[var(--text-primary)]">
                                            {stat.label}
                                        </h4>

                                        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                                            {stat.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-7 border-t border-[var(--border-subtle)] pt-5">
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                            {stat.tag}
                                        </span>

                                        <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--text-secondary)]">
                                            <Activity className="h-3 w-3 text-[var(--accent-primary)]" />
                                            VERIFIED
                                        </div>
                                    </div>

                                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                                        <div
                                            className={`h-full rounded-full ${stat.barColor} ${stat.progressWidth} transition-all duration-500 group-hover:w-full`}
                                        />
                                    </div>

                                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
                                        <span>System activity</span>
                                        <span className="font-semibold text-[var(--text-primary)]">
                                            UPDATED
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-10 flex justify-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-root)] px-4 py-2 text-xs text-[var(--text-secondary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                        Statistics are synchronized with the live platform
                    </div>
                </div>
            </div>
        </section>
    );
}