"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Rocket, BookOpen, ArrowRight, Code, ShieldCheck, Users } from "lucide-react";

export default function HeroBanner() {
    return (
        <section className="relative overflow-hidden bg-[var(--bg-root)] border-b border-[var(--border-subtle)] pt-14 pb-16 lg:pt-20 lg:pb-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Heading + CTA */}
                <div className="text-center max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)] text-[10px] sm:text-xs font-semibold tracking-wide uppercase mb-5"
                    >
                        <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
                        Next-Gen Academic Collaboration Platform
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className="text-2xl sm:text-3xl lg:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.12]"
                    >
                        Bridge Theory with{" "}
                        <span className="text-[var(--accent-primary)]">
                            Real-World Engineering
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.14 }}
                        className="mt-5 text-base sm:text-md text-[var(--text-secondary)] leading-relaxed"
                    >
                        UniHub integrates project pitch matchmaking, faculty supervision, agile Kanban tracking, and cloud coding environments into a unified campus ecosystem.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.2 }}
                        className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5"
                    >
                        <Link
                            href="/pitches"
                            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-contrast)] font-semibold text-sm transition-colors flex items-center justify-center gap-2 group"
                        >
                            <Rocket className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            Pitch a Project
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Link>

                        <Link
                            href="/resources"
                            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-section)] border border-[var(--border-strong)] text-[var(--text-primary)] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                        >
                            <BookOpen className="w-4 h-4 text-[var(--text-secondary)]" />
                            Explore Resources
                        </Link>
                    </motion.div>
                </div>

                {/* Workspace Showcase Frame + Back Glow */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.26 }}
                    className="relative mt-12"
                >
                    {/* Soft Burnt-Amber Backlight Halo */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-3xl bg-[#B45309]/15 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FEF3C7]/80 blur-3xl"
                    />

                    <div className="relative rounded-2xl bg-[var(--bg-section)] border border-[var(--border-subtle)] p-3 sm:p-5">
                        <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
                            {/* Minimal Window Strip */}
                            <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--bg-section-alt)] border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)]" />
                                </div>
                                <span className="font-medium text-[var(--text-primary)]">
                                    UniHub Workspace Preview
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] border border-[var(--badge-border)] text-[var(--badge-text)]">
                                    Live Flow
                                </span>
                            </div>

                            {/* Replace with your real workspace screenshot */}
                            <div className="aspect-[16/9] w-full bg-[var(--bg-section)] flex items-center justify-center">
                                <img
                                    src="https://i.ibb.co.com/hFYk8KRQ/image.png"
                                    alt="UniHub workspace dashboard, Kanban board, and code editor"
                                    className="w-full h-full object-cover object-top"
                                />
                            </div>
                        </div>

                        {/* Compact Flat Feature Strip */}
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
                            <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-3">
                                <div className="p-2 rounded-md bg-[var(--bg-section)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                                    <Users className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-[var(--text-primary)] font-semibold text-sm">Matchmaking</h4>
                                    <p className="text-[var(--text-secondary)] text-xs">Find peers &amp; supervisors</p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-3">
                                <div className="p-2 rounded-md bg-[var(--bg-section)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                                    <Code className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-[var(--text-primary)] font-semibold text-sm">In-Browser IDE</h4>
                                    <p className="text-[var(--text-secondary)] text-xs">C, C++, Python &amp; Java</p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-3">
                                <div className="p-2 rounded-md bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)]">
                                    <ShieldCheck className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-[var(--text-primary)] font-semibold text-sm">Agile Validation</h4>
                                    <p className="text-[var(--text-secondary)] text-xs">Faculty review gates</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}