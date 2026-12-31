"use client";

import { useState } from "react";
import { X, Lightbulb } from "lucide-react";
import { createPitch } from "@/lib/action/createPitch";

const INITIAL_FORM = {
    title: "",
    category: "Web Dev",
    description: "",
    requiredSkills: "",
    roleInTeam: "Lead Developer",
};

export default function CreatePitchModal({
    isOpen,
    onClose,
    onPitchCreated,
    user,
}) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage("");

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            category: formData.category,
            requiredSkills: formData.requiredSkills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            createdBy: user?.id || user?._id,
            creatorRole:
                user?.role?.toLowerCase() === "faculty" ? "FACULTY" : "STUDENT",
            roleInTeam: formData.roleInTeam.trim(),
        };

        try {
            const res = await createPitch(payload);
            if (res?.success) {
                setFormData(INITIAL_FORM);
                onPitchCreated?.();
                onClose?.();
            } else {
                setErrorMessage(
                    res?.message || res?.error || "Failed to create pitch."
                );
            }
        } catch (err) {
            console.error("Failed to create pitch", err);
            setErrorMessage("An unexpected error occurred while creating pitch.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827] sm:p-8"
            >
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1"
                />

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-5 rounded-lg border border-transparent p-2 text-[#6B7280] transition-colors hover:border-[#E2E6EC] hover:bg-[#FAF8F5] hover:text-[#111827]"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="mb-6 flex items-center gap-3 pt-1">
                    <div className="rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] p-3 text-[#B45309]">
                        <Lightbulb className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold tracking-tight text-[#111827]">
                            Create Project <span className="text-[#B45309]">Pitch</span>
                        </h3>
                        <p className="text-xs text-[#4B5563]">
                            Match with peers and supervisors on UniHub.
                        </p>
                    </div>
                </div>

                {errorMessage && (
                    <div className="mb-4 rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#991B1B]">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                            Project Title
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. UniHub - Academic Collaboration Platform"
                            value={formData.title}
                            onChange={(e) =>
                                setFormData({ ...formData, title: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Category
                            </label>
                            <select
                                value={formData.category}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        category: e.target.value,
                                    })
                                }
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#111827] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                            >
                                <option value="DSA">DSA</option>
                                <option value="Web Dev">Web Dev</option>
                                <option value="Machine Learning">
                                    Machine Learning
                                </option>
                                <option value="Embedded Systems">
                                    Embedded Systems
                                </option>
                                <option value="Cyber Security">
                                    Cyber Security
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Your Role in Team
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Lead Developer / Researcher"
                                value={formData.roleInTeam}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        roleInTeam: e.target.value,
                                    })
                                }
                                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                            Description
                        </label>
                        <textarea
                            required
                            rows={3}
                            placeholder="Centralized project matching and learning ecosystem for universities..."
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value,
                                })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                            Required Skills (Comma Separated)
                        </label>
                        <input
                            type="text"
                            placeholder="React.js, Node.js, MongoDB"
                            value={formData.requiredSkills}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    requiredSkills: e.target.value,
                                })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 w-full rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                    >
                        {loading ? "Creating Pitch..." : "Publish Pitch"}
                    </button>
                </form>
            </div>
        </div>
    );
}