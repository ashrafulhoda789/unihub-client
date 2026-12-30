/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import Link from "next/link";
import {
    Building2,
    ExternalLink,
    Pencil,
    UserCheck,
    X,
} from "lucide-react";
import { useState } from "react";
import { updatePublicProfile } from "@/lib/action/users";

export default function PublicProfileSection({
    userId,
    role,
    initialProfile,
    fallbackUser,
}) {
    const normalizedRole = String(role || "").toUpperCase();
    if (normalizedRole !== "STUDENT" && normalizedRole !== "FACULTY") {
        return null;
    }

    const isFaculty = normalizedRole === "FACULTY";

    const [profile, setProfile] = useState(initialProfile || null);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        institution:
            initialProfile?.institution ||
            initialProfile?.university ||
            fallbackUser?.institution ||
            fallbackUser?.university ||
            "",
        department: initialProfile?.department || "",
        semester: initialProfile?.semester || "",
        designation: initialProfile?.designation || "",
        headline: initialProfile?.headline || "",
        bio: initialProfile?.bio || "",
        availability: initialProfile?.availability || "OPEN",
        skillsText: Array.isArray(initialProfile?.skills)
            ? initialProfile.skills.join(", ")
            : "",
        interestsText: Array.isArray(initialProfile?.interests)
            ? initialProfile.interests.join(", ")
            : "",
        githubUrl:
            initialProfile?.links?.github || initialProfile?.githubUrl || "",
        linkedinUrl:
            initialProfile?.links?.linkedin || initialProfile?.linkedinUrl || "",
        portfolioUrl:
            initialProfile?.links?.portfolio || initialProfile?.portfolioUrl || "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;

        setSaving(true);
        setMessage("");

        const skills = form.skillsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 25);
        const interests = form.interestsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 25);

        const payload = {
            userId,
            institution: form.institution.trim(),
            university: form.institution.trim(),
            department: form.department.trim(),
            semester: !isFaculty ? form.semester.trim() : "",
            designation: isFaculty ? form.designation.trim() : "",
            headline: form.headline.trim(),
            bio: form.bio.trim(),
            availability: form.availability,
            skills,
            interests,
            githubUrl: form.githubUrl.trim(),
            linkedinUrl: form.linkedinUrl.trim(),
            portfolioUrl: form.portfolioUrl.trim(),
        };

        try {
            const res = await updatePublicProfile(payload);
            if (res?.unauthorized || res?.forbidden) {
                setMessage(
                    res?.message ||
                    (res?.status === 403
                        ? "Forbidden (403): Backend rejected this profile update."
                        : "Session expired (401): Please sign in again.")
                );
                return;
            }
            if (res?.success === false) {
                setMessage(res?.message || res?.error || "Failed to save.");
                return;
            }

            setProfile((prev) => ({
                ...(prev || {}),
                ...payload,
                links: {
                    github: payload.githubUrl,
                    linkedin: payload.linkedinUrl,
                    portfolio: payload.portfolioUrl,
                },
            }));
            setMessage("Public profile saved successfully.");
            setIsEditing(false);
        } catch (err) {
            setMessage(err?.message || "Failed to save public profile.");
        } finally {
            setSaving(false);
        }
    };

    const institutionText =
        profile?.institution ||
        profile?.university ||
        form.institution ||
        "University / College not added yet";
    const skills = Array.isArray(profile?.skills) ? profile.skills : [];
    const interests = Array.isArray(profile?.interests) ? profile.interests : [];
    const hasProfileData = Boolean(
        profile?.institution ||
        profile?.university ||
        profile?.bio ||
        profile?.headline ||
        skills.length > 0
    );

    return (
        <section className="space-y-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                        <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-[#111827]">
                            Public Profile
                        </h2>
                        <p className="text-xs text-[#6B7280]">
                            Shown to pitch owners when they review your join requests.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={`/profile/${userId}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B45309] hover:text-[#92400E]"
                    >
                        View Public Profile
                        <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            setMessage("");
                            setIsEditing((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#92400E]"
                    >
                        {isEditing ? (
                            <>
                                <X className="h-3.5 w-3.5" />
                                Cancel
                            </>
                        ) : (
                            <>
                                <Pencil className="h-3.5 w-3.5" />
                                {hasProfileData ? "Edit Public Profile" : "Add Public Profile"}
                            </>
                        )}
                    </button>
                </div>
            </div>

            {message && (
                <div className="rounded-xl border border-[#B45309]/25 bg-[#FEF3C7]/70 px-4 py-2.5 text-xs font-medium text-[#92400E]">
                    {message}
                </div>
            )}

            {isEditing ? (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-xl border border-[#E2E6EC] bg-white p-4 sm:p-5"
                >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                University / College Name
                            </label>
                            <input
                                type="text"
                                name="institution"
                                value={form.institution}
                                onChange={handleChange}
                                placeholder="e.g., BGCTUB"
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                Department
                            </label>
                            <input
                                type="text"
                                name="department"
                                value={form.department}
                                onChange={handleChange}
                                placeholder="e.g., CSE"
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                            />
                        </div>

                        {isFaculty ? (
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                    Designation
                                </label>
                                <input
                                    type="text"
                                    name="designation"
                                    value={form.designation}
                                    onChange={handleChange}
                                    placeholder="e.g., Assistant Professor"
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                    Semester
                                </label>
                                <input
                                    type="text"
                                    name="semester"
                                    value={form.semester}
                                    onChange={handleChange}
                                    placeholder="e.g., 8th"
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                                />
                            </div>
                        )}

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                Availability
                            </label>
                            <select
                                name="availability"
                                value={form.availability}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                            >
                                <option value="OPEN">Open for Pitches</option>
                                <option value="LIMITED">Limited Availability</option>
                                <option value="UNAVAILABLE">Unavailable</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Headline
                        </label>
                        <input
                            type="text"
                            name="headline"
                            value={form.headline}
                            onChange={handleChange}
                            placeholder={
                                isFaculty
                                    ? "e.g., Research Advisor • Systems & AI"
                                    : "e.g., Full-Stack Developer • ML Enthusiast"
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#374151]">
                            Bio & Fit Summary
                        </label>
                        <textarea
                            name="bio"
                            rows={3}
                            value={form.bio}
                            onChange={handleChange}
                            placeholder="Write a short bio so pitch owners can judge your fit..."
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                Skills (comma separated)
                            </label>
                            <input
                                type="text"
                                name="skillsText"
                                value={form.skillsText}
                                onChange={handleChange}
                                placeholder="React, TypeScript, Python"
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#374151]">
                                {isFaculty ? "Research Areas" : "Interests"} (comma separated)
                            </label>
                            <input
                                type="text"
                                name="interestsText"
                                value={form.interestsText}
                                onChange={handleChange}
                                placeholder="AI, Full-Stack, Open Source"
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <input
                            type="url"
                            name="githubUrl"
                            value={form.githubUrl}
                            onChange={handleChange}
                            placeholder="GitHub URL"
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                        />
                        <input
                            type="url"
                            name="linkedinUrl"
                            value={form.linkedinUrl}
                            onChange={handleChange}
                            placeholder="LinkedIn URL"
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                        />
                        <input
                            type="url"
                            name="portfolioUrl"
                            value={form.portfolioUrl}
                            onChange={handleChange}
                            placeholder="Portfolio URL"
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#111827] outline-none focus:border-[#B45309]"
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="rounded-xl border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F5F7FA]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Public Profile"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="rounded-xl border border-[#E2E6EC] bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B5563]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
                            <Building2 className="h-3.5 w-3.5 text-[#B45309]" />
                            {institutionText}
                        </span>
                        {profile?.department && <span>Dept: {profile.department}</span>}
                        {!isFaculty && profile?.semester && (
                            <span>Semester: {profile.semester}</span>
                        )}
                        {isFaculty && profile?.designation && (
                            <span>{profile.designation}</span>
                        )}
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                            {profile?.availability || form.availability}
                        </span>
                    </div>

                    {(profile?.headline || profile?.bio) && (
                        <p className="mt-2.5 text-xs leading-relaxed text-[#374151]">
                            {profile?.headline || profile?.bio}
                        </p>
                    )}

                    {(skills.length > 0 || interests.length > 0) && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {skills.slice(0, 8).map((skill) => (
                                <span
                                    key={skill}
                                    className="rounded-md border border-[#eaece2] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#111827]"
                                >
                                    {skill}
                                </span>
                            ))}
                            {interests.slice(0, 5).map((item) => (
                                <span
                                    key={item}
                                    className="rounded-md border border-[#E2E6EC] bg-[#F5F7FA] px-2 py-0.5 text-[11px] text-[#4B5563]"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}