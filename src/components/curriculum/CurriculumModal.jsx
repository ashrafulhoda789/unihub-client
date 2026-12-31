/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { uploadToCloudinary } from '@/lib/upload';
import { useState, useEffect, useCallback } from 'react';
import RichTextEditor from '@/components/editor/RichTextEditor';
import {
    HiCloudArrowUp,
    HiLink,
    HiPlus,
    HiSparkles,
    HiTrash,
    HiXMark,
} from 'react-icons/hi2';

const INITIAL_FORM_STATE = {
    title: '',
    courseName: '',
    courseId: '',
    documentType: 'pdf',
    semester: '1st',
    department: 'CSE',
    fileUrl: '',
    publicId: '',
    fileName: '',
    sourceType: 'upload', // 'upload' | 'link' (for curriculum)
    primaryLinkUrl: '',
    resources: [],
    description: '',
    highlights: [],
    highlightsInput: '',
    resourceLink: '',
    classroomInputMode: 'upload', // 'upload' | 'link'
    classroomLinkTitle: '',
    classroomLinkUrl: '',
    classroomCategory: 'mid',
};

function isValidHttpUrl(value) {
    try {
        const parsed = new URL(String(value || '').trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
}

export default function CurriculumModal({
    isOpen,
    onClose,
    onSubmit,
    initialData = null,
    isSubmitting = false,
}) {
    const [targetType, setTargetType] = useState('curriculum');
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [uploading, setUploading] = useState(false);
    const [generatingAi, setGeneratingAi] = useState(false);
    const [uploadError, setUploadError] = useState('');

    useEffect(() => {
        setUploadError('');

        if (initialData) {
            const isClassroom =
                initialData.targetType === 'classroom' ||
                Boolean(initialData.classroomCategory);

            const initialFileUrl = initialData.fileUrl || '';
            const initialLink = initialData.resourceLink || '';
            const inferredSourceType =
                initialData.sourceType ||
                (!initialFileUrl && initialLink ? 'link' : 'upload');

            setFormData({
                ...INITIAL_FORM_STATE,
                title: initialData.title || '',
                courseName: initialData.courseName || '',
                courseId: initialData.courseId || '',
                documentType: initialData.documentType || 'pdf',
                semester: initialData.semester || '1st',
                department: initialData.department || 'CSE',
                fileUrl: initialFileUrl,
                publicId: initialData.publicId || '',
                fileName: initialData.fileName || '',
                sourceType: inferredSourceType,
                primaryLinkUrl:
                    initialData.primaryLinkUrl ||
                    (inferredSourceType === 'link' ? initialFileUrl || initialLink : ''),
                description: initialData.description || '',
                highlights: Array.isArray(initialData.highlights)
                    ? initialData.highlights
                    : [],
                highlightsInput: Array.isArray(initialData.highlights)
                    ? initialData.highlights.join(', ')
                    : '',
                resourceLink: initialLink,
                classroomCategory: initialData.classroomCategory || 'mid',
                resources: Array.isArray(initialData.resources)
                    ? initialData.resources
                    : [],
            });
            setTargetType(isClassroom ? 'classroom' : 'curriculum');
        } else {
            setFormData(INITIAL_FORM_STATE);
            setTargetType('curriculum');
        }
    }, [initialData, isOpen]);

    const handleClose = useCallback(() => {
        if (isSubmitting || uploading || generatingAi) return;
        onClose?.();
    }, [isSubmitting, uploading, generatingAi, onClose]);

    const handleGenerateDescription = async () => {
        const trimmedTitle = formData.title.trim();
        if (!trimmedTitle) {
            setUploadError('Please enter a Title first so AI can generate the description.');
            return;
        }

        setGeneratingAi(true);
        setUploadError('');

        try {
            const res = await fetch('/api/ai/curriculum-description', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: trimmedTitle,
                    courseName: formData.courseName,
                    courseId: formData.courseId,
                    documentType: formData.documentType,
                    semester: formData.semester,
                    department: formData.department,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data?.description) {
                setUploadError(data?.error || 'Failed to generate AI description.');
                return;
            }

            const nextHighlights = Array.isArray(data?.highlights)
                ? [...new Set(data.highlights.map((item) => String(item || '').trim()).filter(Boolean))]
                : [];

            setFormData((prev) => ({
                ...prev,
                description: data.description,
                ...(nextHighlights.length > 0
                    ? {
                        highlights: nextHighlights,
                        highlightsInput: nextHighlights.join(', '),
                    }
                    : {}),
            }));
        } catch (error) {
            console.error('AI generation failed:', error);
            setUploadError('Network error while generating AI description.');
        } finally {
            setGeneratingAi(false);
        }
    };

    // Handle File Uploads (Curriculum -> Single, Classroom -> Multiple)
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploading(true);
        setUploadError('');

        try {
            if (targetType === 'curriculum') {
                const file = files[0];
                const uploadRes = await uploadToCloudinary(file);
                const uploadedUrl = uploadRes?.url || uploadRes?.secure_url || '';
                if (!uploadedUrl) {
                    setUploadError('Cloudinary upload did not return a file URL.');
                    return;
                }
                setFormData((prev) => ({
                    ...prev,
                    sourceType: 'upload',
                    fileUrl: uploadedUrl,
                    publicId: uploadRes?.public_id || '',
                    fileName: file.name,
                }));
            } else {
                const uploadedFiles = await Promise.all(
                    files.map(async (file) => {
                        const uploadRes = await uploadToCloudinary(file);
                        const uploadedUrl = uploadRes?.url || uploadRes?.secure_url || '';
                        return uploadedUrl
                            ? {
                                fileUrl: uploadedUrl,
                                publicId: uploadRes?.public_id || '',
                                fileName: file.name,
                                sourceType: 'upload',
                            }
                            : null;
                    })
                );

                const validFiles = uploadedFiles.filter(Boolean);
                if (validFiles.length === 0) {
                    setUploadError('Failed to upload selected files to Cloudinary.');
                    return;
                }

                setFormData((prev) => ({
                    ...prev,
                    resources: [...prev.resources, ...validFiles],
                }));
            }
        } catch (error) {
            console.error('Upload failed:', error);
            setUploadError(error?.message || 'Cloudinary upload failed.');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const handleAddClassroomLink = () => {
        const trimmedUrl = formData.classroomLinkUrl.trim();
        const trimmedTitle = formData.classroomLinkTitle.trim();

        setUploadError('');
        if (!trimmedUrl || !isValidHttpUrl(trimmedUrl)) {
            setUploadError('Please enter a valid http:// or https:// resource link.');
            return;
        }

        const newItem = {
            fileUrl: trimmedUrl,
            publicId: '',
            fileName: trimmedTitle || trimmedUrl,
            sourceType: 'link',
        };

        setFormData((prev) => ({
            ...prev,
            resources: [...prev.resources, newItem],
            classroomLinkTitle: '',
            classroomLinkUrl: '',
        }));
    };

    const handleRemoveResource = (index) => {
        setFormData((prev) => ({
            ...prev,
            resources: prev.resources.filter((_, i) => i !== index),
        }));
    };

    const handleRemoveSingleFile = () => {
        setFormData((prev) => ({
            ...prev,
            fileUrl: '',
            publicId: '',
            fileName: '',
        }));
    };

    const handleHighlightsChange = (e) => {
        const value = e.target.value;
        const parsedArray = value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);

        setFormData((prev) => ({
            ...prev,
            highlightsInput: value,
            highlights: parsedArray,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setUploadError('');

        if (targetType === 'classroom') {
            const pendingUrl = formData.classroomLinkUrl.trim();
            const resourcesToSubmit = [...formData.resources];

            if (pendingUrl) {
                if (!isValidHttpUrl(pendingUrl)) {
                    setUploadError('Please enter a valid http:// or https:// link.');
                    return;
                }
                resourcesToSubmit.push({
                    fileUrl: pendingUrl,
                    publicId: '',
                    fileName: formData.classroomLinkTitle.trim() || pendingUrl,
                    sourceType: 'link',
                });
            }

            onSubmit?.({
                title: formData.title,
                courseName: formData.courseName,
                courseId: formData.courseId,
                documentType: formData.documentType,
                semester: formData.semester,
                department: formData.department,
                resources: resourcesToSubmit,
                classroomCategory: formData.classroomCategory,
                targetType: 'classroom',
                targetCollection: 'classroom_resources',
            });
        } else {
            const trimmedPrimaryLink = formData.primaryLinkUrl.trim();
            const trimmedOptionalLink = formData.resourceLink.trim();

            if (
                formData.sourceType === 'link' &&
                trimmedPrimaryLink &&
                !isValidHttpUrl(trimmedPrimaryLink)
            ) {
                setUploadError('Please enter a valid http:// or https:// primary resource link.');
                return;
            }
            if (trimmedOptionalLink && !isValidHttpUrl(trimmedOptionalLink)) {
                setUploadError('Please enter a valid http:// or https:// reference link.');
                return;
            }

            const effectiveFileUrl =
                formData.sourceType === 'link'
                    ? trimmedPrimaryLink || formData.fileUrl
                    : formData.fileUrl || trimmedPrimaryLink;

            onSubmit?.({
                title: formData.title,
                courseName: formData.courseName,
                courseId: formData.courseId,
                documentType: formData.documentType,
                semester: formData.semester,
                department: formData.department,
                description: formData.description,
                highlights: formData.highlights,
                primaryLinkUrl: trimmedPrimaryLink,
                resourceLink: trimmedOptionalLink,
                fileUrl: effectiveFileUrl,
                publicId: formData.sourceType === 'link' ? '' : formData.publicId,
                fileName:
                    formData.fileName ||
                    (formData.sourceType === 'link' ? trimmedPrimaryLink : ''),
                sourceType: formData.sourceType,
                targetType: 'curriculum',
                targetCollection: 'curriculum_resources',
            });
        }
    };

    if (!isOpen) return null;

    const inputClass =
        'w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] p-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]';
    const labelClass =
        'mb-1 block text-xs font-semibold uppercase tracking-wider text-[#374151]';
    const isBusy = isSubmitting || uploading || generatingAi;

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]"
            >
                <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-4">
                    <h2 className="text-xl font-bold text-[#111827]">
                        {initialData ? 'Edit Resource' : 'Add New Resource'}
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isBusy}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-[#6B7280] transition-colors hover:bg-[#FAF8F5] hover:text-[#111827] disabled:opacity-50"
                    >
                        <HiXMark className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    {/* TYPE SELECTOR */}
                    <div>
                        <label className={labelClass}>Resource Target Type</label>
                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadError('');
                                    setTargetType('curriculum');
                                }}
                                className={`rounded-lg py-2 text-xs font-bold transition-colors ${targetType === 'curriculum'
                                    ? 'bg-[#B45309] text-[#FFFFFF]'
                                    : 'text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]'
                                    }`}
                            >
                                Curriculum Resource
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadError('');
                                    setTargetType('classroom');
                                }}
                                className={`rounded-lg py-2 text-xs font-bold transition-colors ${targetType === 'classroom'
                                    ? 'bg-[#B45309] text-[#FFFFFF]'
                                    : 'text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]'
                                    }`}
                            >
                                Classroom Resource
                            </button>
                        </div>
                    </div>

                    {/* CLASSROOM CATEGORY */}
                    {targetType === 'classroom' && (
                        <div className="space-y-2 rounded-xl border border-[#eaece2] bg-[#FAF8F5] p-3.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#92400E]">
                                Classroom Category
                            </label>
                            <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] p-1">
                                {[
                                    { id: 'book', label: 'Book' },
                                    { id: 'mid', label: 'Midterm Exam' },
                                    { id: 'final', label: 'Final Exam' },
                                ].map((tab) => (
                                    <button
                                        type="button"
                                        key={tab.id}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                classroomCategory: tab.id,
                                            }))
                                        }
                                        className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${formData.classroomCategory === tab.id
                                            ? 'bg-[#B45309] text-[#FFFFFF]'
                                            : 'text-[#4B5563] hover:bg-[#F5F7FA] hover:text-[#111827]'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TITLE */}
                    <div>
                        <label className={labelClass}>Title</label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    title: e.target.value,
                                }))
                            }
                            className={inputClass}
                            placeholder="e.g., Data Structures Lecture Notes"
                        />
                    </div>

                    {/* COURSE NAME & ID */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>Course Name</label>
                            <input
                                type="text"
                                required
                                value={formData.courseName}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        courseName: e.target.value,
                                    }))
                                }
                                className={inputClass}
                                placeholder="e.g., Algorithm Design"
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Course ID</label>
                            <input
                                type="text"
                                required
                                value={formData.courseId}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        courseId: e.target.value,
                                    }))
                                }
                                className={inputClass}
                                placeholder="e.g., CSE-2101"
                            />
                        </div>
                    </div>

                    {/* DOCUMENT TYPE, SEMESTER & DEPARTMENT */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className={labelClass}>Document Type</label>
                            <select
                                value={formData.documentType}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        documentType: e.target.value,
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="pdf">PDF</option>
                                <option value="video">Video</option>
                                <option value="slide">Slide / Presentation</option>
                                <option value="doc">Document</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Semester</label>
                            <select
                                value={formData.semester}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        semester: e.target.value,
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="1st">1st Semester</option>
                                <option value="2nd">2nd Semester</option>
                                <option value="3rd">3rd Semester</option>
                                <option value="4th">4th Semester</option>
                                <option value="5th">5th Semester</option>
                                <option value="6th">6th Semester</option>
                                <option value="7th">7th Semester</option>
                                <option value="8th">8th Semester</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Department</label>
                            <select
                                value={formData.department}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        department: e.target.value,
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="CSE">CSE</option>
                                <option value="EEE">EEE</option>
                                <option value="ECE">ECE</option>
                                <option value="Civil">Civil</option>
                            </select>
                        </div>
                    </div>

                    {/* CURRICULUM FIELDS */}
                    {targetType === 'curriculum' && (
                        <>
                            <div>
                                <div className="mb-1 flex items-center justify-between gap-2">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-[#374151]">
                                        Description
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleGenerateDescription}
                                        disabled={isBusy || !formData.title.trim()}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#FDE68A] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <HiSparkles className="h-3.5 w-3.5" />
                                        {generatingAi ? 'Generating...' : 'Generate with AI'}
                                    </button>
                                </div>
                                <RichTextEditor
                                    value={formData.description}
                                    onChange={(html) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            description: html,
                                        }))
                                    }
                                    placeholder="Write a detailed, formatted description or click Generate with AI..."
                                />
                            </div>

                            <div>
                                <label className="mb-1 flex justify-between text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                                    <span>Key Highlights</span>
                                    <span className="text-[10px] font-normal lowercase text-[#6B7280]">
                                        (separate with comma)
                                    </span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.highlightsInput}
                                    onChange={handleHighlightsChange}
                                    className={inputClass}
                                    placeholder="e.g., Dynamic Resizing Logic, Time Complexity, Heap Allocation"
                                />
                            </div>
                        </>
                    )}

                    {/* RESOURCE UPLOAD (CLOUDINARY OR LINK) */}
                    <div className="space-y-3 rounded-xl border border-[#eaece2] bg-[#FAF8F5] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-[#92400E]">
                                {targetType === 'classroom'
                                    ? 'Classroom Resources '
                                    : 'Resource Source'}
                            </label>

                            <div className="inline-flex rounded-lg border border-[#E2E6EC] bg-white p-0.5 text-xs font-semibold">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUploadError('');
                                        setFormData((prev) =>
                                            targetType === 'curriculum'
                                                ? { ...prev, sourceType: 'upload' }
                                                : { ...prev, classroomInputMode: 'upload' }
                                        );
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${(targetType === 'curriculum'
                                        ? formData.sourceType
                                        : formData.classroomInputMode) === 'upload'
                                        ? 'bg-[#B45309] text-white'
                                        : 'text-[#4B5563] hover:text-[#111827]'
                                        }`}
                                >
                                    <HiCloudArrowUp className="h-3.5 w-3.5" />
                                    Upload
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUploadError('');
                                        setFormData((prev) =>
                                            targetType === 'curriculum'
                                                ? { ...prev, sourceType: 'link' }
                                                : { ...prev, classroomInputMode: 'link' }
                                        );
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${(targetType === 'curriculum'
                                        ? formData.sourceType
                                        : formData.classroomInputMode) === 'link'
                                        ? 'bg-[#B45309] text-white'
                                        : 'text-[#4B5563] hover:text-[#111827]'
                                        }`}
                                >
                                    <HiLink className="h-3.5 w-3.5" />
                                    Link
                                </button>
                            </div>
                        </div>

                        {/* CURRICULUM: CLOUDINARY */}
                        {targetType === 'curriculum' && formData.sourceType === 'upload' && (
                            <div>
                                <input
                                    type="file"
                                    onChange={handleFileUpload}
                                    className="w-full cursor-pointer rounded-xl border border-[#D1D5DB] bg-white p-1 text-xs text-[#4B5563] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#FEF3C7] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#92400E] hover:file:bg-[#FDE68A]"
                                />
                                {formData.fileUrl && (
                                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#B45309]/30 bg-[#FEF3C7]/60 p-2.5 text-xs">
                                        <span className="max-w-[85%] truncate font-semibold text-[#92400E]">
                                            ✓ {formData.fileName || formData.fileUrl}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleRemoveSingleFile}
                                            className="ml-2 rounded-md p-1 text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                                            aria-label="Remove uploaded file"
                                        >
                                            <HiTrash className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* CURRICULUM: LINK */}
                        {targetType === 'curriculum' && formData.sourceType === 'link' && (
                            <div className="space-y-2">
                                <input
                                    type="url"
                                    value={formData.primaryLinkUrl}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            primaryLinkUrl: e.target.value,
                                            fileUrl: e.target.value,
                                            publicId: '',
                                        }))
                                    }
                                    className={inputClass}
                                    placeholder="https://drive.google.com/... or https://example.com/resource"
                                />
                                <p className="text-[11px] text-[#6B7280]">
                                    Paste a direct PDF, Drive, YouTube, or reference link.
                                </p>
                            </div>
                        )}

                        {/* CLASSROOM: CLOUDINARY */}
                        {targetType === 'classroom' && formData.classroomInputMode === 'upload' && (
                            <input
                                type="file"
                                multiple
                                onChange={handleFileUpload}
                                className="w-full cursor-pointer rounded-xl border border-[#D1D5DB] bg-white p-1 text-xs text-[#4B5563] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#FEF3C7] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#92400E] hover:file:bg-[#FDE68A]"
                            />
                        )}

                        {/* CLASSROOM: LINK */}
                        {targetType === 'classroom' && formData.classroomInputMode === 'link' && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                                <input
                                    type="text"
                                    value={formData.classroomLinkTitle}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            classroomLinkTitle: e.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                    placeholder="Label (e.g., Mid Notes)"
                                />
                                <input
                                    type="url"
                                    value={formData.classroomLinkUrl}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            classroomLinkUrl: e.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                    placeholder="https://example.com/notes"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddClassroomLink}
                                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#B45309] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#92400E]"
                                >
                                    <HiPlus className="h-4 w-4" />
                                    Add
                                </button>
                            </div>
                        )}

                        {uploading && (
                            <p className="text-xs font-medium text-[#B45309]">
                                Uploading to Cloudinary...
                            </p>
                        )}

                        {generatingAi && (
                            <p className="text-xs font-medium text-[#92400E]">
                                Generating description with AI...
                            </p>
                        )}

                        {uploadError && (
                            <p className="rounded-lg border border-[#991B1B]/25 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                                {uploadError}
                            </p>
                        )}

                        {/* CLASSROOM ATTACHED LIST (FILES + LINKS) */}
                        {targetType === 'classroom' && formData.resources.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                                <p className="text-xs font-semibold text-[#4B5563]">
                                    Attached Resources ({formData.resources.length}):
                                </p>
                                <ul className="space-y-1.5">
                                    {formData.resources.map((item, idx) => (
                                        <li
                                            key={`${item.publicId || item.fileUrl}-${idx}`}
                                            className="flex items-center justify-between gap-2 rounded-xl border border-[#B45309]/30 bg-white p-2 text-xs"
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span className="shrink-0 rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold uppercase text-[#92400E]">
                                                    {item.sourceType === 'link' ? 'Link' : 'File'}
                                                </span>
                                                <span className="truncate font-semibold text-[#111827]">
                                                    {item.fileName || item.fileUrl}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveResource(idx)}
                                                className="shrink-0 rounded-md p-1 text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                                                aria-label="Remove resource"
                                            >
                                                <HiTrash className="h-4 w-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* OPTIONAL / ADDITIONAL REFERENCE LINK FOR CURRICULUM */}
                    {targetType === 'curriculum' && (
                        <div>
                            <label className={labelClass}>
                                {formData.sourceType === 'link'
                                    ? 'Additional Reference Link (Optional)'
                                    : 'Optional Reference Link'}
                            </label>
                            <input
                                type="url"
                                value={formData.resourceLink}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        resourceLink: e.target.value,
                                    }))
                                }
                                className={inputClass}
                                placeholder="https://example.com/reference"
                            />
                        </div>
                    )}

                    {/* FOOTER BUTTONS */}
                    <div className="flex justify-end gap-3 border-t border-[#E2E6EC] pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isBusy}
                            className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isBusy}
                            className="rounded-xl bg-[#B45309] px-5 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Saving...'
                                : initialData
                                    ? 'Update Resource'
                                    : 'Add Resource'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}