/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import { useState } from "react";
import { updatePublicProfile } from "@/lib/action/user";

export default function PublicProfileEditor({ user }) {
    const role = String(user?.role || "").toUpperCase();
    if (role !== "STUDENT" && role !== "FACULTY") return null;

    const [form, setForm] = useState({
        userId: user?.id || user?._id || "",
        institution: user?.institution || user?.university || "",
        department: user?.department || "",
        semester: user?.semester || "",
        designation: user?.designation || "",
        headline: user?.headline || "",
        bio: user?.bio || "",
        availability: user?.availability || "OPEN",
        skillsText: Array.isArray(user?.skills) ? user.skills.join(", ") : "",
        interestsText: Array.isArray(user?.interests) ? user.interests.join(", ") : "",
        githubUrl: user?.githubUrl || "",
        linkedinUrl: user?.linkedinUrl || "",
        portfolioUrl: user?.portfolioUrl || "",
    });
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatusMsg("");

        const payload = {
            userId: form.userId,
            institution: form.institution.trim(),
            university: form.institution.trim(),
            department: form.department.trim(),
            semester: role === "STUDENT" ? form.semester.trim() : "",
            designation: role === "FACULTY" ? form.designation.trim() : "",
            headline: form.headline.trim(),
            bio: form.bio.trim(),
            availability: form.availability,
            skills: form.skillsText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            interests: form.interestsText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            githubUrl: form.githubUrl.trim(),
            linkedinUrl: form.linkedinUrl.trim(),
            portfolioUrl: form.portfolioUrl.trim(),
        };

        try {
            const res = await updatePublicProfile(payload);
            if (res?.unauthorized || res?.forbidden) {
                setStatusMsg("Session expired or not permitted.");
            } else if (res?.success === false) {
                setStatusMsg(res?.message || "Update failed.");
            } else {
                setStatusMsg("Public profile updated!");
            }
        } catch (err) {
            setStatusMsg(err?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#111827]">
                    Public Profile Settings
                </h2>
                {form.userId && (
                    <a
                        href={`/profile/${form.userId}`}
                        className="text-xs font-semibold text-[#B45309] hover:underline"
                    >
                        View Public Profile
                    </a>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                    name="institution"
                    value={form.institution}
                    onChange={handleChange}
                    placeholder="University / College Name"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
                <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="Department (e.g., CSE)"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />

                {role === "STUDENT" ? (
                    <input
                        name="semester"
                        value={form.semester}
                        onChange={handleChange}
                        placeholder="Semester (e.g., 8th)"
                        className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                    />
                ) : (
                    <input
                        name="designation"
                        value={form.designation}
                        onChange={handleChange}
                        placeholder="Designation (e.g., Assistant Professor)"
                        className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                    />
                )}

                <select
                    name="availability"
                    value={form.availability}
                    onChange={handleChange}
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                >
                    <option value="OPEN">Open for Pitches</option>
                    <option value="LIMITED">Limited Availability</option>
                    <option value="UNAVAILABLE">Unavailable</option>
                </select>
            </div>

            <input
                name="headline"
                value={form.headline}
                onChange={handleChange}
                placeholder="Short headline (e.g., Full-Stack Developer • ML Enthusiast)"
                className="w-full rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
            />

            <textarea
                name="bio"
                rows={3}
                value={form.bio}
                onChange={handleChange}
                placeholder="Bio & what kind of pitches you fit best..."
                className="w-full rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                    name="skillsText"
                    value={form.skillsText}
                    onChange={handleChange}
                    placeholder="Skills (comma separated)"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
                <input
                    name="interestsText"
                    value={form.interestsText}
                    onChange={handleChange}
                    placeholder={
                        role === "FACULTY"
                            ? "Research areas (comma separated)"
                            : "Interests (comma separated)"
                    }
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <input
                    name="githubUrl"
                    value={form.githubUrl}
                    onChange={handleChange}
                    placeholder="GitHub URL"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
                <input
                    name="linkedinUrl"
                    value={form.linkedinUrl}
                    onChange={handleChange}
                    placeholder="LinkedIn URL"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
                <input
                    name="portfolioUrl"
                    value={form.portfolioUrl}
                    onChange={handleChange}
                    placeholder="Portfolio URL"
                    className="rounded-xl border border-[#eaece2] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                />
            </div>

            <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#4B5563]">
                    {statusMsg}
                </span>
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#92400E] disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Public Profile"}
                </button>
            </div>
        </form>
    );
}