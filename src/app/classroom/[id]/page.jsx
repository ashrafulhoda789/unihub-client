'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    Download,
    FileText,
    BookOpen,
    Eye,
    X,
    Layers,
    User,
    Calendar,
} from 'lucide-react';
import { getSingleClassroomResource } from '@/lib/api/classroom';

export default function ClassroomResourceDetail({ params }) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;

    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [previewFile, setPreviewFile] = useState(null);

    useEffect(() => {
        let active = true;

        const fetchResourceDetail = async () => {
            setLoading(true);
            try {
                const res = await getSingleClassroomResource(id);
                const data = res?.data || res;
                if (!active) return;

                if (data) {
                    setResource(data);
                    setError(null);
                } else {
                    setError('Resource not found.');
                }
            } catch (err) {
                if (!active) return;
                console.error('Failed to fetch resource detail:', err);
                setError('Failed to load resource details.');
            } finally {
                if (active) setLoading(false);
            }
        };

        if (id) {
            fetchResourceDetail();
        }

        return () => {
            active = false;
        };
    }, [id]);

    const getFilesList = () => {
        if (!resource) return [];

        if (Array.isArray(resource.resources) && resource.resources.length > 0) {
            return resource.resources.map((file, idx) => ({
                name:
                    file.name ||
                    file.title ||
                    `${resource.title} - File ${idx + 1}`,
                url: file.url || file.fileUrl || file.link,
                size: file.size || 'Standard',
                type: file.type || resource.documentType || 'PDF',
            }));
        }

        const singleUrl = resource.fileUrl || resource.link;
        if (singleUrl) {
            return [
                {
                    name: resource.fileName || resource.title || 'Document File',
                    url: singleUrl,
                    size: resource.size || 'Standard',
                    type: resource.documentType || 'PDF',
                },
            ];
        }

        return [];
    };

    const files = getFilesList();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FFFFFF] px-4 py-10 text-[#111827] sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl space-y-6">
                    <div className="h-6 w-40 rounded-lg bg-[#F5F7FA]" />
                    <div className="h-72 rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-8" />
                </div>
            </div>
        );
    }

    if (error || !resource) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFFFF] p-6 text-[#111827]">
                <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FAF8F5] p-8 text-center">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                    />
                    <p className="mb-5 rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#991B1B]">
                        {error || 'Resource not found.'}
                    </p>
                    <Link
                        href="/classroom"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Classroom
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FFFFFF] px-3 py-8 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl space-y-6">
                {/* Navigation Back */}
                <Link
                    href="/classroom"
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B45309]/40 hover:bg-[#FEF3C7]/60 hover:text-[#92400E]"
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Classroom
                </Link>

                {/* Main Content Card */}
                <article className="relative space-y-6 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 sm:p-8">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-[#D97706]"
                    />

                    {/* Header Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                                {resource.department || 'CSE'}
                            </span>
                            <span className="rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#374151]">
                                {resource.semester
                                    ? `${resource.semester} Semester`
                                    : 'General'}
                            </span>
                        </div>
                        <span className="rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#92400E]">
                            {resource.classroomCategory ||
                                resource.category ||
                                resource.documentType ||
                                'Resource'}
                        </span>
                    </div>

                    {/* Title & Course Info */}
                    <div className="space-y-2">
                        <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                            {resource.title}
                        </h1>
                        {resource.courseName && (
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E] sm:text-sm">
                                <BookOpen className="h-4 w-4 text-[#B45309]" />
                                {resource.courseName}{' '}
                                {resource.courseId ? (
                                    <span className="rounded bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs text-[#374151] border border-[#E2E6EC]">
                                        {resource.courseId}
                                    </span>
                                ) : null}
                            </p>
                        )}
                    </div>

                    {/* Description Section */}
                    {resource.description && (
                        <div className="border-t border-[#E2E6EC] pt-5">
                            <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                                Description
                            </h2>
                            <p className="whitespace-pre-line rounded-xl border-l-4 border-[#B45309] bg-[#FFFFFF] p-4 text-xs leading-relaxed text-[#374151] sm:text-sm">
                                {resource.description}
                            </p>
                        </div>
                    )}

                    {/* Additional Metadata Grid */}
                    <div className="grid grid-cols-1 gap-3 border-y border-[#E2E6EC] py-4 text-xs sm:grid-cols-3">
                        <div className="rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                            <span className="mb-1 block text-[#6B7280]">
                                Uploaded By
                            </span>
                            <span className="flex items-center gap-1.5 truncate font-bold text-[#111827]">
                                <User className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                                {resource.uploadedBy || 'Admin'}
                            </span>
                        </div>
                        <div className="rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                            <span className="mb-1 block text-[#6B7280]">
                                Total Files
                            </span>
                            <span className="font-bold text-[#111827] tabular-nums">
                                {files.length} Attachment(s)
                            </span>
                        </div>
                        <div className="rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5">
                            <span className="mb-1 block text-[#6B7280]">
                                Uploaded On
                            </span>
                            <span className="flex items-center gap-1.5 font-bold text-[#111827]">
                                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                                {resource.createdAt
                                    ? new Date(
                                          resource.createdAt
                                      ).toLocaleDateString()
                                    : 'Recent'}
                            </span>
                        </div>
                    </div>

                    {/* Attached Files List */}
                    <div className="space-y-3 pt-1">
                        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                            <Layers className="h-4 w-4 text-[#B45309]" />
                            Attached Documents ({files.length})
                        </h2>

                        {files.length === 0 ? (
                            <div className="rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] p-4 text-xs text-[#6B7280]">
                                No specific file attachments found in this record.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {files.map((file, idx) => (
                                    <div
                                        key={`${file.name}-${idx}`}
                                        className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-4 transition-colors hover:border-[#92400E] sm:flex-row sm:items-center"
                                    >
                                        {/* File Info */}
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="truncate text-xs font-bold text-[#111827] transition-colors group-hover:text-[#B45309] sm:text-sm">
                                                    {file.name}
                                                </p>
                                                <p className="text-[10px] font-medium uppercase text-[#6B7280] sm:text-[11px]">
                                                    {file.type} • {file.size}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex w-full items-center justify-end gap-2 border-t border-[#E2E6EC] pt-2.5 sm:w-auto sm:border-0 sm:pt-0">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewFile(file)}
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827] sm:flex-initial"
                                            >
                                                <Eye className="h-3.5 w-3.5 text-[#B45309]" />
                                                Preview
                                            </button>
                                            {file.url && (
                                                <a
                                                    href={file.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:flex-initial"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    Download
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </article>
            </div>

            {/* Interactive Preview Modal */}
            {previewFile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-2 sm:p-6">
                    <div className="relative flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] sm:h-[85vh]">
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 "
                        />

                        {/* Modal Header */}
                        <div className="flex items-center justify-between gap-2 border-b border-[#E2E6EC] bg-[#F5F7FA] px-4 py-3 sm:px-6 sm:py-4">
                            <div className="flex items-center gap-2 overflow-hidden pt-0.5">
                                <FileText className="h-4 w-4 shrink-0 text-[#B45309]" />
                                <h3 className="truncate text-xs font-bold text-[#111827] sm:text-sm">
                                    {previewFile.name}
                                </h3>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 sm:gap-2">
                                {previewFile.url && (
                                    <a
                                        href={previewFile.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-xl bg-[#B45309] px-3 py-1.5 text-[11px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] sm:text-xs"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        <span className="hidden sm:inline">
                                            Download
                                        </span>
                                    </a>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPreviewFile(null)}
                                    aria-label="Close preview"
                                    className="rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] p-1.5 text-[#4B5563] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827]"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body / Iframe */}
                        <div className="relative flex flex-1 items-center justify-center bg-[#F5F7FA]">
                            {previewFile.url ? (
                                <iframe
                                    src={previewFile.url}
                                    title={previewFile.name}
                                    className="h-full w-full border-0 bg-[#FFFFFF]"
                                />
                            ) : (
                                <div className="text-xs text-[#6B7280]">
                                    Preview link not available for this file.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}