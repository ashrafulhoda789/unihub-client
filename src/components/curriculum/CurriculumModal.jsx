/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { uploadToCloudinary } from '@/lib/upload';
import { useState, useEffect, useCallback } from 'react';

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
    resources: [],
    description: '',
    highlights: [],
    highlightsInput: '',
    resourceLink: '',
    classroomCategory: 'mid',
};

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

    useEffect(() => {
        if (initialData) {
            const isClassroom =
                initialData.targetType === 'classroom' ||
                Boolean(initialData.classroomCategory);

            setFormData({
                title: initialData.title || '',
                courseName: initialData.courseName || '',
                courseId: initialData.courseId || '',
                documentType: initialData.documentType || 'pdf',
                semester: initialData.semester || '1st',
                department: initialData.department || 'CSE',
                fileUrl: initialData.fileUrl || '',
                publicId: initialData.publicId || '',
                fileName: initialData.fileName || '',
                description: initialData.description || '',
                highlights: Array.isArray(initialData.highlights)
                    ? initialData.highlights
                    : [],
                highlightsInput: Array.isArray(initialData.highlights)
                    ? initialData.highlights.join(', ')
                    : '',
                resourceLink: initialData.resourceLink || '',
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
        if (isSubmitting || uploading) return;
        onClose?.();
    }, [isSubmitting, uploading, onClose]);

    // Handle File Uploads (Curriculum -> Single, Classroom -> Multiple)
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploading(true);
        try {
            if (targetType === 'curriculum') {
                const file = files[0];
                const uploadRes = await uploadToCloudinary(file);
                const uploadedUrl = uploadRes?.url || uploadRes?.secure_url || '';
                if (uploadedUrl) {
                    setFormData((prev) => ({
                        ...prev,
                        fileUrl: uploadedUrl,
                        publicId: uploadRes?.public_id || '',
                        fileName: file.name,
                    }));
                }
            } else {
                const uploadedFiles = await Promise.all(
                    files.map(async (file) => {
                        const uploadRes = await uploadToCloudinary(file);
                        return {
                            fileUrl: uploadRes?.url || uploadRes?.secure_url || '',
                            publicId: uploadRes?.public_id || '',
                            fileName: file.name,
                        };
                    })
                );

                const validFiles = uploadedFiles.filter((item) => item.fileUrl);

                setFormData((prev) => ({
                    ...prev,
                    resources: [...prev.resources, ...validFiles],
                }));
            }
        } catch (error) {
            console.error('Upload failed:', error);
        } finally {
            setUploading(false);
        }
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

        if (targetType === 'classroom') {
            onSubmit?.({
                title: formData.title,
                courseName: formData.courseName,
                courseId: formData.courseId,
                documentType: formData.documentType,
                semester: formData.semester,
                department: formData.department,
                resources: formData.resources,
                classroomCategory: formData.classroomCategory,
                targetType: 'classroom',
                targetCollection: 'classroom_resources',
            });
        } else {
            onSubmit?.({
                title: formData.title,
                courseName: formData.courseName,
                courseId: formData.courseId,
                documentType: formData.documentType,
                semester: formData.semester,
                department: formData.department,
                description: formData.description,
                highlights: formData.highlights,
                resourceLink: formData.resourceLink,
                fileUrl: formData.fileUrl,
                publicId: formData.publicId,
                fileName: formData.fileName,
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
                        disabled={isSubmitting || uploading}
                        aria-label="Close modal"
                        className="rounded-lg p-1 font-bold text-[#6B7280] transition-colors hover:bg-[#FAF8F5] hover:text-[#111827] disabled:opacity-50"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    {/* TYPE SELECTOR */}
                    <div>
                        <label className={labelClass}>Resource Target Type</label>
                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-1.5">
                            <button
                                type="button"
                                onClick={() => setTargetType('curriculum')}
                                className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                                    targetType === 'curriculum'
                                        ? 'bg-[#B45309] text-[#FFFFFF]'
                                        : 'text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]'
                                }`}
                            >
                                Curriculum Resource
                            </button>
                            <button
                                type="button"
                                onClick={() => setTargetType('classroom')}
                                className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                                    targetType === 'classroom'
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
                                        className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                                            formData.classroomCategory === tab.id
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
                                <label className={labelClass}>Description</label>
                                <textarea
                                    rows={2}
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            description: e.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                    placeholder="Brief description about this resource..."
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

                            <div>
                                <label className={labelClass}>
                                    Similar Resource Link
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
                        </>
                    )}

                    {/* FILE UPLOAD SECTION */}
                    <div>
                        <label className={labelClass}>
                            {targetType === 'classroom'
                                ? 'Upload Files (Multiple Allowed)'
                                : 'Upload File (Single File)'}
                        </label>
                        <input
                            type="file"
                            multiple={targetType === 'classroom'}
                            onChange={handleFileUpload}
                            className="w-full cursor-pointer rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] p-1 text-xs text-[#4B5563] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#FEF3C7] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#92400E] hover:file:bg-[#FDE68A]"
                        />
                        {uploading && (
                            <p className="mt-1.5 text-xs font-medium text-[#B45309]">
                                Uploading file...
                            </p>
                        )}

                        {/* Curriculum Single File View */}
                        {targetType === 'curriculum' && formData.fileUrl && (
                            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#B45309]/30 bg-[#FEF3C7]/60 p-2.5 text-xs">
                                <span className="max-w-[85%] truncate font-semibold text-[#92400E]">
                                    ✓ {formData.fileName || formData.fileUrl}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleRemoveSingleFile}
                                    className="ml-2 rounded-md px-1.5 py-0.5 font-bold text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        {/* Classroom Multiple Files View */}
                        {targetType === 'classroom' &&
                            formData.resources.length > 0 && (
                                <div className="mt-3 space-y-1.5">
                                    <p className="text-xs font-semibold text-[#4B5563]">
                                        Attached Resources ({formData.resources.length}):
                                    </p>
                                    <ul className="space-y-1.5">
                                        {formData.resources.map((item, idx) => (
                                            <li
                                                key={`${item.publicId || item.fileUrl}-${idx}`}
                                                className="flex items-center justify-between rounded-xl border border-[#B45309]/30 bg-[#FEF3C7]/60 p-2 text-xs"
                                            >
                                                <span className="max-w-[82%] truncate font-semibold text-[#92400E]">
                                                    ✓ {item.fileName || item.fileUrl}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveResource(idx)}
                                                    className="ml-2 rounded-md px-1.5 py-0.5 font-bold text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                                                >
                                                    ✕
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                    </div>

                    {/* FOOTER BUTTONS */}
                    <div className="flex justify-end gap-3 border-t border-[#E2E6EC] pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting || uploading}
                            className="rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || uploading}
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