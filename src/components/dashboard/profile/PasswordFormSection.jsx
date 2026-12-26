"use client";

import { useState } from "react";
import { Key, Eye, EyeOff, Loader2, Check } from "lucide-react";
import { updatePassword } from "@/lib/action/password";

const INITIAL_PASSWORDS = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};

export default function PasswordFormSection() {
    const [loading, setLoading] = useState(false);
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [passwords, setPasswords] = useState(INITIAL_PASSWORDS);
    const [msg, setMsg] = useState({ type: "", text: "" });

    const hasLength = passwords.newPassword.length >= 8;
    const hasNumber = /\d/.test(passwords.newPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ type: "", text: "" });

        if (passwords.newPassword !== passwords.confirmPassword) {
            setMsg({
                type: "error",
                text: "New password and confirm password do not match!",
            });
            return;
        }

        if (!hasLength || !hasNumber) {
            setMsg({
                type: "error",
                text: "Please fulfill the password requirements.",
            });
            return;
        }

        setLoading(true);

        try {
            const res = await updatePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });

            if (res?.success || res?.status === 200) {
                setMsg({
                    type: "success",
                    text: "Password changed successfully!",
                });
                setPasswords(INITIAL_PASSWORDS);
            } else {
                setMsg({
                    type: "error",
                    text: res?.message || "Failed to change password.",
                });
            }
        } catch {
            setMsg({
                type: "error",
                text: "An error occurred on the server.",
            });
        } finally {
            setLoading(false);
        }
    };

    const isSuccess = msg.type === "success";
    const inputClass =
        "w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] px-3.5 py-2.5 pr-10 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]";

    return (
        <div className="space-y-6 rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-6 text-[#111827]">
            <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-3">
                <h3 className="flex items-center gap-2 font-semibold text-[#111827]">
                    <Key size={18} className="text-[#B45309]" /> Change Password
                </h3>
            </div>

            {msg.text && (
                <div
                    className={`rounded-xl border p-3 text-sm font-medium ${
                        isSuccess
                            ? "border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]"
                            : "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]"
                    }`}
                >
                    {msg.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Current Password */}
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">
                        Current Password
                    </label>
                    <div className="relative">
                        <input
                            type={showCurrent ? "text" : "password"}
                            value={passwords.currentPassword}
                            onChange={(e) =>
                                setPasswords((prev) => ({
                                    ...prev,
                                    currentPassword: e.target.value,
                                }))
                            }
                            className={inputClass}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent((prev) => !prev)}
                            aria-label={
                                showCurrent
                                    ? "Hide current password"
                                    : "Show current password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] transition-colors hover:text-[#111827]"
                        >
                            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {/* New Password */}
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">
                        New Password
                    </label>
                    <div className="relative">
                        <input
                            type={showNew ? "text" : "password"}
                            value={passwords.newPassword}
                            onChange={(e) =>
                                setPasswords((prev) => ({
                                    ...prev,
                                    newPassword: e.target.value,
                                }))
                            }
                            placeholder="At least 8 characters"
                            className={inputClass}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew((prev) => !prev)}
                            aria-label={
                                showNew
                                    ? "Hide new password"
                                    : "Show new password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] transition-colors hover:text-[#111827]"
                        >
                            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">
                        Confirm Password
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirm ? "text" : "password"}
                            value={passwords.confirmPassword}
                            onChange={(e) =>
                                setPasswords((prev) => ({
                                    ...prev,
                                    confirmPassword: e.target.value,
                                }))
                            }
                            className={inputClass}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm((prev) => !prev)}
                            aria-label={
                                showConfirm
                                    ? "Hide confirm password"
                                    : "Show confirm password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] transition-colors hover:text-[#111827]"
                        >
                            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {/* Validation Checkers */}
                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                    <span
                        className={`flex items-center gap-1 ${
                            hasLength
                                ? "font-semibold text-[#92400E]"
                                : "text-[#6B7280]"
                        }`}
                    >
                        <Check size={14} /> At least 8 characters
                    </span>
                    <span
                        className={`flex items-center gap-1 ${
                            hasNumber
                                ? "font-semibold text-[#92400E]"
                                : "text-[#6B7280]"
                        }`}
                    >
                        <Check size={14} /> One number
                    </span>
                </div>

                <div className="flex justify-end pt-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-[#B45309] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Change Password
                    </button>
                </div>
            </form>
        </div>
    );
}