'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    FolderGit2,
    Code2,
    BookOpen,
    CheckSquare,
    ArrowRight,
} from 'lucide-react';
import { useSession } from '@/lib/auth-client';

export default function CoreFeaturesSection() {
    const { data: session, isPending } = useSession();

    const isAuthenticated = Boolean(session?.user);
    const userRole = (session?.user?.role || 'student').toLowerCase();
    const isFaculty = isAuthenticated && userRole === 'faculty';

    const trackerTarget = isFaculty
        ? '/dashboard/faculty/faculty-pitch-request'
        : '/dashboard/student/my-pitches';

    const trackerLink = isPending
        ? trackerTarget
        : !isAuthenticated
            ? `auth/login?callbackUrl=${encodeURIComponent(trackerTarget)}`
            : trackerTarget;

    const features = [
        {
            icon: FolderGit2,
            title: 'Project Pitching & Collaboration',
            description:
                'Submit your final-year project proposals, track milestones, and connect directly with faculty supervisors.',
            topBadge: 'WORKFLOW ENGINE',
            pills: ['Pitch Submission', 'Supervisor Match', 'Milestone Tracking'],
            link: '/pitches',
            cardSurface: 'bg-[#F5F7FA]',
            footerSurface:
                'bg-[#B45309] hover:bg-[#92400E] text-white border-[#92400E]',
            iconBox: 'bg-[#FEF3C7] text-[#92400E] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FEF3C7] text-[#92400E] border-[#E2E6EC]',
            dotColor: 'bg-[#B45309]',
        },
        {
            icon: Code2,
            title: 'Interactive Code Sandbox',
            description:
                'Run code inside isolated browser web workers, test algorithms live, and debug syntax in real time.',
            topBadge: 'PLAYGROUND IDE',
            pills: ['Isolated Web Worker', 'Live Console', 'Multi-Language'],
            link: '/sandbox',
            cardSurface: 'bg-[#ECEFF4]',
            footerSurface:
                'bg-[#374151] hover:bg-[#1F2937] text-white border-[#1F2937]',
            iconBox: 'bg-[#FFFFFF] text-[#111827] border-[#D1D5DB]',
            badgeStyle: 'bg-[#FFFFFF] text-[#374151] border-[#D1D5DB]',
            dotColor: 'bg-[#4B5563]',
        },
        {
            icon: BookOpen,
            title: 'Curriculum & Shared Resources',
            description:
                'Access curated semester syllabi, lecture notes, technical documentation, and essential materials easily.',
            topBadge: 'KNOWLEDGE BASE',
            pills: ['Semester Syllabus', 'Faculty Notes', 'Cloud Docs'],
            link: '/resources',
            cardSurface: 'bg-[#FAF8F5]',
            footerSurface:
                'bg-[#78350F] hover:bg-[#451A03] text-white border-[#451A03]',
            iconBox: 'bg-[#FFFFFF] text-[#78350F] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FFFFFF] text-[#57534E] border-[#E2E6EC]',
            dotColor: 'bg-[#92400E]',
        },
        {
            icon: CheckSquare,
            title: isFaculty
                ? 'Supervision & Proposal Review'
                : 'Supervision & Milestone Tracking',
            description: isFaculty
                ? 'Streamlined dashboard for faculty members to review, approve, and track student project requests efficiently.'
                : 'Track your assigned supervisor feedback, review project evaluations, and monitor approval progress.',
            topBadge: isFaculty ? 'FACULTY PORTAL' : 'STUDENT TRACKER',
            pills: isFaculty
                ? ['Proposal Approval', 'Request Queue', 'Direct Feedback']
                : ['Supervisor Status', 'Evaluation Feedback', 'Milestone Progress'],
            link: trackerLink,
            cardSurface: 'bg-[#FEF2F2]',
            footerSurface:
                'bg-[#991B1B] hover:bg-[#7F1D1D] text-white border-[#7F1D1D]',
            iconBox: 'bg-[#FFFFFF] text-[#991B1B] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FFFFFF] text-[#991B1B] border-[#E2E6EC]',
            dotColor: 'bg-[#B91C1C]',
        },
    ];

    return (
        <section className="py-20 lg:py-24 bg-[var(--bg-section)] text-[var(--text-primary)] border-t border-[var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-3.5">
                        Engineered for Modern Academics
                    </h2>
                    <p className="text-[var(--text-secondary)] text-[12px] sm:text-sm leading-relaxed">
                        Explore the core pillars designed to streamline collaboration between students, faculty, and administrators.
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {features.map((feature, index) => {
                        const IconComponent = feature.icon;
                        return (
                            <motion.div
                                key={feature.topBadge}
                                initial={{ opacity: 0, y: 14 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.35,
                                    delay: index * 0.06,
                                }}
                            >
                                <div
                                    className={`h-full ${feature.cardSurface} border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors`}
                                >
                                    {/* Card Inner Content Area */}
                                    <div className="p-7 sm:p-8">
                                        {/* Top Row: Main Icon & Top-Right Badge */}
                                        <div className="flex items-center justify-between gap-3 mb-6">
                                            <div
                                                className={`p-3 rounded-xl border ${feature.iconBox}`}
                                            >
                                                <IconComponent className="w-5 h-5" />
                                            </div>

                                            <span
                                                className={`px-3 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase border ${feature.badgeStyle}`}
                                            >
                                                {feature.topBadge}
                                            </span>
                                        </div>

                                        {/* Title & Description */}
                                        <h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-2.5 tracking-tight">
                                            {feature.title}
                                        </h3>

                                        <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed mb-6">
                                            {feature.description}
                                        </p>

                                        {/* Feature Pills / Tags */}
                                        <div className="flex flex-wrap gap-2">
                                            {feature.pills.map((pill) => (
                                                <span
                                                    key={pill}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[var(--border-subtle)] text-xs font-medium text-[var(--badge-text)]"
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${feature.dotColor}`}
                                                    />
                                                    {pill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Bottom Action Footer Bar */}
                                    <Link
                                        href={feature.link}
                                        className={`px-7 sm:px-8 py-4 border-t flex items-center justify-between transition-colors group ${feature.footerSurface}`}
                                    >
                                        <span className="font-semibold text-sm tracking-wide">
                                            {!isPending && !isAuthenticated && index === 3
                                                ? 'Sign in to track'
                                                : 'Explore module'}
                                        </span>

                                        <span className="w-8 h-8 rounded-lg bg-black/15 border border-white/25 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                                            <ArrowRight className="w-4 h-4" />
                                        </span>
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}