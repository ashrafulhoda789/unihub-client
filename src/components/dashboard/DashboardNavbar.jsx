"use client";

import { useSession } from "@/lib/auth-client";
import { Search, Bell, Sparkles, ShieldCheck, UserCheck } from "lucide-react";
import Image from "next/image";

export default function DashboardNavbar() {
    const { data: session } = useSession();
    const user = session?.user;
    const userRole = (user?.role || "").toLowerCase();
    const isAdmin = userRole === "admin";
    const isFaculty = userRole === "faculty";
    const avatarSrc = user?.image || user?.avatar;

    return (
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-[#E2E6EC] bg-[#FFFFFF] px-6 text-[#111827] lg:flex">
            {/* Left: Global Workspace Search */}
            <div className="flex max-w-md flex-1 items-center gap-4">
                <div className="relative w-full">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                        type="text"
                        placeholder="Search workspace, pitches, tasks..."
                        className="w-full rounded-xl border border-[#D1D5DB] bg-[#F5F7FA] py-1.5 pl-9 pr-4 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                </div>
            </div>

            {/* Right: Actions, Badges & Profile */}
            <div className="flex items-center gap-4">
                {/* Academic Session Badge */}
                <div className="flex items-center gap-1.5 rounded-full border border-[#E2E6EC] bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                    <span>Fall 2026 Session</span>
                </div>

                {/* Notifications Bell */}
                <button
                    type="button"
                    title="Notifications"
                    aria-label="Notifications"
                    className="relative rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] p-2 text-[#4B5563] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827]"
                >
                    <Bell className="h-4 w-4" />
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B45309]" />
                </button>

                {/* Divider */}
                <div className="h-6 w-[1px] bg-[#E2E6EC]" />

                {/* User Summary */}
                <div className="flex items-center gap-2.5">
                    {avatarSrc ? (
                        <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-[#E2E6EC] bg-[#FAF8F5]">
                            <Image
                                src={avatarSrc}
                                alt={user?.name || "User"}
                                width={32}
                                height={32}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-xs font-bold uppercase text-[#92400E]">
                            {user?.name ? user.name[0] : "U"}
                        </div>
                    )}
                    <div className="text-left">
                        <p className="text-xs font-bold leading-tight text-[#111827]">
                            {user?.name || "User Account"}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold capitalize text-[#4B5563]">
                            {isAdmin ? (
                                <span className="flex items-center gap-0.5 text-[#991B1B]">
                                    <ShieldCheck className="h-3 w-3" /> Admin
                                </span>
                            ) : isFaculty ? (
                                <span className="flex items-center gap-0.5 text-[#92400E]">
                                    <ShieldCheck className="h-3 w-3" /> Faculty
                                </span>
                            ) : (
                                <span className="flex items-center gap-0.5 text-[#B45309]">
                                    <UserCheck className="h-3 w-3" /> Student
                                </span>
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}