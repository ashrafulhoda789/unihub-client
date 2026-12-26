"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, authClient } from "@/lib/auth-client";
import { GraduationCap, Eye, EyeOff, Lock, Mail, User, ArrowRight } from "lucide-react";
import RoleSelectionModal from "@/components/modals/RoleSelectionModal";

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

    // Google Sign In Handler
    const handleGoogleSignIn = async () => {
        try {
            setError("");
            await signIn.social({
                provider: "google",
                callbackURL: "/",
            });
        } catch {
            setError("Google sign-in failed. Please try again.");
        }
    };

    // Pre-submit Handler (Triggers Modal)
    const handleFormSubmit = (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        // Validation pass -> Open Role Selection Modal
        setIsRoleModalOpen(true);
    };

    const handleRoleConfirmed = async (selectedRole) => {
        setLoading(true);
        setError("");

        await authClient.signUp.email(
            {
                email: formData.email,
                password: formData.password,
                name: formData.name,
                requestedRole: selectedRole,
            },
            {
                onSuccess: () => {
                    setIsRoleModalOpen(false);
                    setLoading(false);
                    router.push("/");
                },
                onError: (ctx) => {
                    setIsRoleModalOpen(false);
                    setError(ctx.error.message || "Registration failed.");
                    setLoading(false);
                },
            }
        );
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] px-4 py-10 text-[#111827]">
            <div className="my-8 w-full max-w-md">
                {/* Brand Header */}
                <div className="mb-8 text-center">
                    <Link
                        href="/"
                        className="mb-3 inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111827]"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <span>
                            Uni<span className="text-[#B45309]">Hub</span>
                        </span>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
                        Create an Account
                    </h1>
                    <p className="mt-1 text-xs text-[#4B5563]">
                        Join UniHub to collaborate and manage projects
                    </p>
                </div>

                {/* Card Form */}
                <div className="relative overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 sm:p-8">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1"
                    />

                    {/* Google Sign In Button */}
                    <button
                        onClick={handleGoogleSignIn}
                        type="button"
                        className="mb-6 flex w-full items-center justify-center gap-3 rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#F5F7FA]"
                    >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                                fill="#B45309"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="#78350F"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="#D97706"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                            />
                            <path
                                fill="#92400E"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                            />
                        </svg>
                        Sign up with Google
                    </button>

                    <div className="relative mb-6 flex items-center justify-center">
                        <div className="w-full border-t border-[#E2E6EC]" />
                        <span className="absolute bg-[#FAF8F5] px-3 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                            OR
                        </span>
                    </div>

                    {error && (
                        <div className="mb-4 rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-3 text-center text-xs font-semibold text-[#991B1B]">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                                <input
                                    type="text"
                                    required
                                    placeholder="Alex Johnson"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#B45309] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                                <input
                                    type="email"
                                    required
                                    placeholder="student@university.edu"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#B45309] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="At least 8 characters"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#B45309] focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B7280] transition-colors hover:text-[#111827]"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    required
                                    placeholder="Re-enter your password"
                                    value={formData.confirmPassword}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            confirmPassword: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#B45309] focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide confirm password"
                                            : "Show confirm password"
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B7280] transition-colors hover:text-[#111827]"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                        >
                            Continue to Select Role
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-[#4B5563]">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-[#B45309] hover:text-[#92400E] hover:underline"
                        >
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>

            {/* Role Selection Modal */}
            <RoleSelectionModal
                isOpen={isRoleModalOpen}
                onClose={() => setIsRoleModalOpen(false)}
                onConfirm={handleRoleConfirmed}
                loading={loading}
            />
        </div>
    );
}