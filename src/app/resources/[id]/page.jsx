'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    FileText,
    ExternalLink,
    BookOpen,
    Clock,
    Building,
    GraduationCap,
    Download,
    Share2,
    Eye,
    UserCheck,
    CheckCircle2,
    FileCheck,
    Bookmark,
    HelpCircle,
    Layers,
} from 'lucide-react';
import { getSingleCurriculum } from '@/lib/api/curriculum';
import { isHtmlContent, sanitizeHtml } from '@/lib/htmlText';

export default function CourseDetailPage({ params }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookmarked, setBookmarked] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let active = true;

        const fetchCourseDetail = async () => {
            try {
                setLoading(true);
                const res = await getSingleCurriculum(id);
                if (active && res?.data) {
                    setCourse(res.data);
                }
            } catch (error) {
                if (active) {
                    console.error('Failed to load course details:', error);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        if (id) fetchCourseDetail();
        return () => {
            active = false;
        };
    }, [id]);

    const handleShare = async () => {
        try {
            if (typeof window !== 'undefined' && navigator.clipboard) {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }
        } catch (err) {
            console.error('Failed to copy link:', err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 text-[#111827] sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6">
                    <div className="h-10 w-44 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA]" />
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <div className="h-56 rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-8" />
                            <div className="h-64 rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-8" />
                        </div>
                        <div className="space-y-6">
                            <div className="h-44 rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6" />
                            <div className="h-56 rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA] p-6" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFFFF] px-4 text-center text-[#111827]">
                <div className="w-full max-w-md rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-8">
                    <h2 className="mb-2 text-2xl font-bold tracking-tight text-[#111827]">
                        Resource Not Found
                    </h2>
                    <p className="mb-6 text-sm text-[#4B5563]">
                        The curriculum resource you are looking for does not exist or has been removed.
                    </p>
                    <Link
                        href="/resources"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Curriculum
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">
                {/* Navigation Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/resources"
                        className="group inline-flex items-center gap-2 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:border-[#B45309]/40 hover:bg-[#FEF3C7]/60 hover:text-[#92400E]"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                        Back to Curriculum
                    </Link>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setBookmarked((prev) => !prev)}
                            title={bookmarked ? 'Bookmarked' : 'Bookmark'}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                bookmarked
                                    ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                                    : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#374151] hover:bg-[#F5F7FA]'
                            }`}
                        >
                            <Bookmark className="h-4 w-4" />
                            <span className="hidden sm:inline">
                                {bookmarked ? 'Saved' : 'Save'}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={handleShare}
                            title="Share link"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#F5F7FA]"
                        >
                            <Share2 className="h-4 w-4" />
                            <span className="hidden sm:inline">
                                {copied ? 'Copied' : 'Share'}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Main Grid: Left Content (2 cols) & Right Sidebar (1 col) */}
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
                    {/* Left Column: Core Curriculum Information */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Header Banner */}
                        <article className="relative space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 sm:p-8">
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 bg-[#D97706]"
                            />

                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                                    {course.documentType || 'PDF'}
                                </span>
                                <span className="rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold uppercase text-[#374151]">
                                    {course.semester} Semester
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#92400E]">
                                    <UserCheck className="h-3.5 w-3.5 text-[#B45309]" />
                                    Verified Material
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-4xl sm:leading-tight">
                                {course.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-3 pt-1 text-sm font-semibold text-[#92400E]">
                                <span>{course.courseName}</span>
                                <span className="text-[#9CA3AF]">•</span>
                                <span className="rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs text-[#111827]">
                                    {course.courseId}
                                </span>
                            </div>
                        </article>

                        {/* Description & Learning Topics */}
                        <section className="space-y-6 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 sm:p-8">
                            <div>
                                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#111827]">
                                    <BookOpen className="h-4 w-4 text-[#B45309]" />
                                    Resource Overview
                                </h2>

                                {course.description ? (
                                    isHtmlContent(course.description) ? (
                                        <div
                                            className="rounded-xl border-l-4 border-[#B45309] bg-[#F5F7FA] p-4 text-sm leading-relaxed text-[#374151] [&_a]:text-[#B45309] [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#B45309] [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#111827] [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#111827] [&_li]:my-0.5 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#FFFFFF] [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-xs [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5"
                                            dangerouslySetInnerHTML={{
                                                __html: sanitizeHtml(course.description),
                                            }}
                                        />
                                    ) : (
                                        <p className="whitespace-pre-line rounded-xl border-l-4 border-[#B45309] bg-[#F5F7FA] p-4 text-sm leading-relaxed text-[#374151]">
                                            {course.description}
                                        </p>
                                    )
                                ) : (
                                    <p className="rounded-xl border-l-4 border-[#B45309] bg-[#F5F7FA] p-4 text-sm leading-relaxed text-[#374151]">
                                        This resource contains detailed academic content and guidelines for this course.
                                    </p>
                                )}
                            </div>

                            {/* Dynamic Core Topics / Highlights Checklist */}
                            <div>
                                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#111827]">
                                    <CheckCircle2 className="h-4 w-4 text-[#B45309]" />
                                    Key Topics & Modules
                                </h2>

                                {course.highlights && course.highlights.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                                        {course.highlights.map((topic, i) => (
                                            <div
                                                key={`${topic}-${i}`}
                                                className="flex items-center gap-2.5 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-3 text-[#374151]"
                                            >
                                                <FileCheck className="h-4 w-4 shrink-0 text-[#B45309]" />
                                                <span className="font-medium">{topic}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-3.5 text-xs italic text-[#6B7280]">
                                        No specific highlights specified for this resource.
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Document Preview Section */}
                        {course.fileUrl && (
                            <section className="space-y-4 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 sm:p-8">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#111827]">
                                        <Eye className="h-4 w-4 text-[#B45309]" />
                                        Document Viewer
                                    </h2>
                                    <a
                                        href={course.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:text-[#92400E] hover:underline"
                                    >
                                        Open Fullscreen <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                </div>

                                <div className="relative flex h-96 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#F5F7FA]">
                                    {course.fileUrl.toLowerCase().endsWith('.pdf') ? (
                                        <iframe
                                            src={course.fileUrl}
                                            className="h-full w-full"
                                            title="PDF Preview"
                                        />
                                    ) : (
                                        <div className="space-y-3 p-6 text-center">
                                            <FileText className="mx-auto h-12 w-12 text-[#B45309]" />
                                            <p className="text-sm font-semibold text-[#111827]">
                                                Inline preview is optimized for PDF documents.
                                            </p>
                                            <a
                                                href={course.fileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                                            >
                                                <Download className="h-4 w-4" /> Download File to View
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right Column: Metadata Sidebar & Actions */}
                    <div className="space-y-6">
                        {/* Download & Actions Box */}
                        <div className="relative space-y-3.5 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6">
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                            />
                            <h3 className="pt-1 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                                Access Material
                            </h3>

                            {course.fileUrl ? (
                                <a
                                    href={course.fileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                                >
                                    <Download className="h-4 w-4" /> Download Attachment
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="w-full cursor-not-allowed rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] py-3 text-sm font-semibold text-[#9CA3AF]"
                                >
                                    No File Attached
                                </button>
                            )}

                            {course.resourceLink && (
                                <a
                                    href={course.resourceLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] py-3 text-sm font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
                                >
                                    <ExternalLink className="h-4 w-4" /> Open Reference Link
                                </a>
                            )}
                        </div>

                        {/* Resource Metadata Info Card */}
                        <div className="space-y-4 rounded-2xl border border-[#eaece2] bg-[#F5F7FA] p-6">
                            <h3 className="border-b border-[#E2E6EC] pb-2 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                                Specifications
                            </h3>

                            <div className="space-y-3 text-xs">
                                <div className="flex items-center justify-between rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                                    <span className="flex items-center gap-1.5 text-[#4B5563]">
                                        <Building className="h-4 w-4 text-[#B45309]" /> Department
                                    </span>
                                    <span className="font-bold text-[#111827]">
                                        {course.department}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                                    <span className="flex items-center gap-1.5 text-[#4B5563]">
                                        <GraduationCap className="h-4 w-4 text-[#B45309]" /> Semester
                                    </span>
                                    <span className="font-bold text-[#111827]">
                                        {course.semester} Semester
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                                    <span className="flex items-center gap-1.5 text-[#4B5563]">
                                        <Layers className="h-4 w-4 text-[#B45309]" /> File Format
                                    </span>
                                    <span className="font-bold uppercase text-[#92400E]">
                                        {course.documentType || 'PDF'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                                    <span className="flex items-center gap-1.5 text-[#4B5563]">
                                        <Clock className="h-4 w-4 text-[#B45309]" /> Uploaded Date
                                    </span>
                                    <span className="font-bold text-[#111827]">
                                        {course.createdAt
                                            ? new Date(course.createdAt).toLocaleDateString()
                                            : 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Faculty / Author Info Card */}
                        <div className="space-y-3 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                                Provided By
                            </h3>
                            <div className="flex items-center gap-3 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B45309] text-sm font-bold text-[#FFFFFF]">
                                    {course.uploadedBy
                                        ? course.uploadedBy.charAt(0).toUpperCase()
                                        : 'A'}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold text-[#111827]">
                                        {course.uploadedBy
                                            ? course.uploadedBy.split('@')[0]
                                            : 'Contributor'}
                                    </p>
                                    <p className="truncate text-xs text-[#4B5563]">
                                        {course.uploadedBy || 'Academic Faculty'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Help Card */}
                        <div className="space-y-2 rounded-2xl border border-[#E2E6EC] bg-[#ECEFF4] p-5 text-xs text-[#4B5563]">
                            <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                                <HelpCircle className="h-4 w-4 text-[#B45309]" /> Need Help?
                            </p>
                            <p className="leading-relaxed">
                                If this material contains broken links or incorrect information, please report it to your department coordinator.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}