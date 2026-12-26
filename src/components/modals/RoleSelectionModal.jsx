"use client";

import { useState } from "react";
import {
    GraduationCap,
    UserCheck,
    ShieldCheck,
    CheckCircle2,
    X,
} from "lucide-react";

export default function RoleSelectionModal({
    isOpen,
    onClose,
    onConfirm,
    loading,
}) {
    const [selectedRole, setSelectedRole] = useState("student"); // Default role: student

    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm(selectedRole);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4">
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827] sm:p-8">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1"
                />

                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    aria-label="Close role selection modal"
                    className="absolute right-4 top-4 rounded-lg border border-[#E2E6EC] bg-[#F5F7FA] p-2 text-[#4B5563] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827] disabled:opacity-50"
                >
                    <X className="h-4 w-4" />
                </button>

                {/* Header */}
                <div className="mb-6 pt-1 text-center">
                    <div className="mb-3 inline-flex rounded-2xl border border-[#E2E6EC] bg-[#FEF3C7] p-3 text-[#B45309]">
                        <UserCheck className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-[#111827]">
                        Select Your Academic Role
                    </h3>
                    <p className="mt-1 text-xs text-[#4B5563]">
                        Choose your role on UniHub to personalize your workspace &amp; permissions.
                    </p>
                </div>

                {/* Role Options */}
                <div className="mb-6 space-y-3">
                    {/* Student Role Option */}
                    <button
                        type="button"
                        onClick={() => setSelectedRole("student")}
                        className={`flex w-full cursor-pointer items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                            selectedRole === "student"
                                ? "border-[#B45309] bg-[#FEF3C7]/70 text-[#111827]"
                                : "border-[#E2E6EC] bg-[#FAF8F5] text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F5F7FA]"
                        }`}
                    >
                        <div
                            className={`rounded-lg p-2.5 transition-colors ${
                                selectedRole === "student"
                                    ? "bg-[#B45309] text-[#FFFFFF]"
                                    : "border border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563]"
                            }`}
                        >
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-bold text-[#111827]">
                                    Student
                                </h4>
                                {selectedRole === "student" && (
                                    <CheckCircle2 className="h-4 w-4 text-[#B45309]" />
                                )}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                                Pitch project ideas, find team members, submit deliverables, and practice coding.
                            </p>
                        </div>
                    </button>

                    {/* Faculty / Teacher Role Option */}
                    <button
                        type="button"
                        onClick={() => setSelectedRole("faculty")}
                        className={`flex w-full cursor-pointer items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                            selectedRole === "faculty"
                                ? "border-[#B45309] bg-[#FEF3C7]/70 text-[#111827]"
                                : "border-[#E2E6EC] bg-[#FAF8F5] text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F5F7FA]"
                        }`}
                    >
                        <div
                            className={`rounded-lg p-2.5 transition-colors ${
                                selectedRole === "faculty"
                                    ? "bg-[#92400E] text-[#FFFFFF]"
                                    : "border border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563]"
                            }`}
                        >
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-bold text-[#111827]">
                                    Faculty Member / Supervisor
                                </h4>
                                {selectedRole === "faculty" && (
                                    <CheckCircle2 className="h-4 w-4 text-[#92400E]" />
                                )}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                                Supervise student projects, validate Kanban task milestones, and address learning gaps.
                            </p>
                        </div>
                    </button>
                </div>

                {/* Action Button */}
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] px-4 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                >
                    {loading
                        ? "Completing Registration..."
                        : "Complete Account Creation"}
                </button>
            </div>
        </div>
    );
}