'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Sparkles,
    UserPlus,
    FolderGit2,
    ShieldCheck,
    Archive,
    ArrowRight,
} from 'lucide-react';

export default function HowItWorksSection() {
    const steps = [
        {
            stepNum: '01',
            icon: UserPlus,
            title: 'Sign Up & Select Role',
            tag: 'Onboarding',
            cardSurface: 'bg-[#F5F7FA]',
            accentHex: '#B45309',
            iconBox: 'bg-[#FEF3C7] text-[#92400E] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FFFFFF] text-[#92400E] border-[#E2E6EC]',
        },
        {
            stepNum: '02',
            icon: FolderGit2,
            title: 'Pitch or Match Teams',
            tag: 'Proposal Intake',
            cardSurface: 'bg-[#ECEFF4]',
            accentHex: '#374151',
            iconBox: 'bg-[#FFFFFF] text-[#111827] border-[#D1D5DB]',
            badgeStyle: 'bg-[#FFFFFF] text-[#374151] border-[#D1D5DB]',
        },
        {
            stepNum: '03',
            icon: ShieldCheck,
            title: 'Faculty Review & Gates',
            tag: 'Approval Gate',
            cardSurface: 'bg-[#FAF8F5]',
            accentHex: '#78350F',
            iconBox: 'bg-[#FFFFFF] text-[#78350F] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FFFFFF] text-[#57534E] border-[#E2E6EC]',
        },
        {
            stepNum: '04',
            icon: Archive,
            title: 'Submit & Archive Defense',
            tag: 'Completion',
            cardSurface: 'bg-[#FEF2F2]',
            accentHex: '#991B1B',
            iconBox: 'bg-[#FFFFFF] text-[#991B1B] border-[#E2E6EC]',
            badgeStyle: 'bg-[#FFFFFF] text-[#991B1B] border-[#E2E6EC]',
        },
    ];

    const totalSteps = String(steps.length).padStart(2, '0');

    return (
        <section className="py-20 lg:py-24 bg-[var(--bg-root)] text-[var(--text-primary)] border-t border-[var(--border-subtle)] overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-14">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)] text-xs font-semibold uppercase tracking-wider mb-4">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        <span>Seamless Workflow</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-3.5">
                        Do You want to join UniHub?
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed">
                        A four-stage academic pipeline connecting onboarding, proposal intake, faculty review gates, and defense archival.
                    </p>
                </div>

                {/* Animated Flow Rail (Desktop) */}
                <div className="hidden lg:block relative mb-10">
                    <div className="h-[2px] w-full bg-[var(--border-subtle)] relative overflow-hidden rounded-full">
                        <motion.div
                            className="h-full w-1/3 bg-[var(--accent-primary)]"
                            animate={{ x: ['-35%', '300%'] }}
                            transition={{
                                duration: 4.8,
                                repeat: Infinity,
                                ease: 'linear',
                            }}
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-5 -mt-[9px]">
                        {steps.map((step, index) => (
                            <div key={step.stepNum} className="flex items-center justify-center">
                                <motion.div
                                    className="w-4 h-4 rounded-full bg-[var(--bg-root)] border-2 flex items-center justify-center"
                                    style={{ borderColor: step.accentHex }}
                                    animate={{ scale: [1, 1.25, 1] }}
                                    transition={{
                                        duration: 2.5,
                                        repeat: Infinity,
                                        delay: index * 0.45,
                                        ease: 'easeInOut',
                                    }}
                                >
                                    <span
                                        className="w-1.5 h-1.5 rounded-full"
                                        style={{ backgroundColor: step.accentHex }}
                                    />
                                </motion.div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Steps Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {steps.map((item, index) => {
                        const IconComponent = item.icon;
                        return (
                            <motion.div
                                key={item.stepNum}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.4, delay: index * 0.08 }}
                                className="relative"
                            >
                                <div
                                    className={`h-full ${item.cardSurface} border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl p-6 flex flex-col justify-between transition-colors`}
                                >
                                    <div>
                                        {/* Top Row: Icon & Step Number */}
                                        <div className="flex items-center justify-between gap-2 mb-5">
                                            <div className={`p-3 rounded-xl border ${item.iconBox}`}>
                                                <IconComponent className="w-5 h-5" />
                                            </div>
                                            <span className="text-2xl font-bold text-[var(--text-primary)]/25 select-none tabular-nums">
                                                {item.stepNum}
                                            </span>
                                        </div>

                                        {/* Stage Pill */}
                                        <span
                                            className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold border mb-3 ${item.badgeStyle}`}
                                        >
                                            {item.tag}
                                        </span>

                                        {/* Title */}
                                        <h3 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
                                            {item.title}
                                        </h3>
                                    </div>

                                    {/* Bottom Flow Indicator */}
                                    <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                                        <span className="text-[11px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                                            Step {item.stepNum} / {totalSteps}
                                        </span>
                                        <motion.span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ backgroundColor: item.accentHex }}
                                            animate={{ opacity: [0.45, 1, 0.45] }}
                                            transition={{
                                                duration: 2.2,
                                                repeat: Infinity,
                                                delay: index * 0.35,
                                            }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                
            </div>
        </section>
    );
}