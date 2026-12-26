'use client';

import Link from 'next/link';
import { GraduationCap, Globe, Mail } from 'lucide-react';
import { BsGithub } from 'react-icons/bs';
import { usePathname } from 'next/navigation';

export default function Footer() {
    const pathName = usePathname();

    if (pathName?.startsWith('/dashboard')) {
        return null;
    }

    return (
        <footer className="border-t border-[#2E333D] bg-[#1D2026] text-sm text-[#A1A8B3]">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                    {/* Brand Info */}
                    <div className="space-y-4 md:col-span-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#F9FAFB]"
                        >
                            <div className="rounded-lg border border-[#3B414D] bg-[#262A33] p-2 text-[#F59E0B]">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                            <span>
                                Uni<span className="text-[#F59E0B]">Hub</span>
                            </span>
                        </Link>
                        <p className="text-xs leading-relaxed text-[#A1A8B3]">
                            Unified academic collaboration, project management, and resource moderation system built for modern universities.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="mb-3 text-sm font-semibold text-[#F9FAFB]">
                            Platform Modules
                        </h4>
                        <ul className="space-y-2 text-xs">
                            <li>
                                <Link
                                    href="/pitches"
                                    className="transition-colors hover:text-[#F59E0B]"
                                >
                                    Open Pitch Room
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/resources"
                                    className="transition-colors hover:text-[#F59E0B]"
                                >
                                    Curriculum Library
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/classroom"
                                    className="transition-colors hover:text-[#F59E0B]"
                                >
                                    Classroom
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/sandbox"
                                    className="transition-colors hover:text-[#F59E0B]"
                                >
                                    Sandboxed IDE
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Departments */}
                    <div>
                        <h4 className="mb-3 text-sm font-semibold text-[#F9FAFB]">
                            Academic Domains
                        </h4>
                        <ul className="space-y-2 text-xs">
                            <li>
                                <span className="text-[#A1A8B3]">
                                    Computer Science &amp; Engineering
                                </span>
                            </li>
                            <li>
                                <span className="text-[#A1A8B3]">
                                    Software Engineering
                                </span>
                            </li>
                            <li>
                                <span className="text-[#A1A8B3]">
                                    Artificial Intelligence &amp; ML
                                </span>
                            </li>
                            <li>
                                <span className="text-[#A1A8B3]">
                                    Embedded Systems &amp; IoT
                                </span>
                            </li>
                        </ul>
                    </div>

                    {/* Contact & Legal */}
                    <div className="space-y-3">
                        <h4 className="mb-3 text-sm font-semibold text-[#F9FAFB]">
                            System Info
                        </h4>
                        <div className="flex items-center gap-2.5 text-[#D1D5DB]">
                            <a
                                href="https://github.com/ashrafulhoda789"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="UniHub GitHub"
                                className="rounded-lg border border-[#3B414D] bg-[#262A33] p-2 transition-colors hover:border-[#B45309] hover:text-[#F59E0B]"
                            >
                                <BsGithub className="h-4 w-4" />
                            </a>
                            <Link
                                href="/resources"
                                aria-label="Academic Portal"
                                className="rounded-lg border border-[#3B414D] bg-[#262A33] p-2 transition-colors hover:border-[#B45309] hover:text-[#F59E0B]"
                            >
                                <Globe className="h-4 w-4" />
                            </Link>
                            <a
                                href="mailto:contact@unihub.edu"
                                aria-label="Contact Email"
                                className="rounded-lg border border-[#3B414D] bg-[#262A33] p-2 transition-colors hover:border-[#B45309] hover:text-[#F59E0B]"
                            >
                                <Mail className="h-4 w-4" />
                            </a>
                        </div>
                        <p className="pt-2 text-xs text-[#A1A8B3]">
                            Developed for Academic Capstone &amp; Research Thesis Workflow.
                        </p>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#2E333D] pt-6 text-xs text-[#7B828E] sm:flex-row">
                    <p>&copy; 2026 UniHub System. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link
                            href="/privacy"
                            className="transition-colors hover:text-[#F59E0B] hover:underline"
                        >
                            Privacy Policy
                        </Link>
                        <Link
                            href="/terms"
                            className="transition-colors hover:text-[#F59E0B] hover:underline"
                        >
                            Terms of Service
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}