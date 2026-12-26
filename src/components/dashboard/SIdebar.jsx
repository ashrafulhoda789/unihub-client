"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import {
    FolderGit2,
    User,
    Code2,
    GraduationCap,
    CheckSquare,
    BookOpen,
    LogOut,
    Menu,
    X,
    ShieldCheck,
    UserCheck,
    ChevronRight,
    LayoutDashboard,
    FolderCheck,
    Users,
} from "lucide-react";

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const user = session?.user;
    const userRole = (user?.role || "").toLowerCase();
    const isAdmin = userRole === "admin";
    const isFaculty = userRole === "faculty";

    const adminNav = [
        { name: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { name: "User Management", href: "/dashboard/admin/user-management", icon: Users },
        { name: "Curriculum & Resources", href: "/dashboard/admin/resources", icon: BookOpen },
        { name: "Profile", href: "/dashboard/admin/profile", icon: User },
    ];

    const studentNav = [
        { name: "Overview", href: "/dashboard/student", icon: LayoutDashboard },
        { name: "My Pitches", href: "/dashboard/student/my-pitches", icon: FolderGit2 },
        { name: "My Pitch Request", href: "/dashboard/student/pitch-request", icon: FolderCheck },
        { name: "IDE Sandbox", href: "/sandbox", icon: Code2 },
        { name: "Profile", href: "/dashboard/student/profile", icon: User },
    ];

    const facultyNav = [
        { name: "Overview", href: "/dashboard/faculty", icon: LayoutDashboard },
        { name: "My Pitch", href: "/dashboard/faculty/my-pitches", icon: FolderGit2 },
        { name: "Supervision Requests", href: "/dashboard/faculty/faculty-pitch-request", icon: CheckSquare },
        { name: "Curriculum & Resources", href: "/dashboard/faculty/resources", icon: BookOpen },
        { name: "Profile", href: "/dashboard/faculty/profile", icon: User },
    ];

    const navItems = isAdmin ? adminNav : isFaculty ? facultyNav : studentNav;

    const handleSignOut = async () => {
        await signOut({
            fetchOptions: {
                onSuccess: () => {
                    setIsMobileOpen(false);
                    window.dispatchEvent(new Event("auth:changed"));
                    router.refresh();
                    router.push("/auth/login");
                },
            },
        });
    };

    return (
        <>
            {/* Mobile & Tablet Top Navbar with Hamburger Toggle */}
            <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E2E6EC] bg-[#FFFFFF] px-4 py-3 lg:hidden">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#111827]"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                        <GraduationCap className="h-4 w-4" />
                    </div>
                    <span>
                        Uni<span className="text-[#B45309]">Hub</span>
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    aria-label="Toggle dashboard navigation"
                    className="rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] p-2 text-[#374151] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827]"
                >
                    {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {/* Mobile & Tablet Drawer Overlay Backdrop */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-[#111827]/40 lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar Container (Desktop Sticky + Mobile/Tablet Drawer) */}
            <aside
                className={`fixed top-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col justify-between border-r border-[#eaece2] bg-[#FAF8F5] text-[#111827] transition-transform duration-200 ease-in-out lg:sticky ${
                    isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                <div className="relative overflow-y-auto">
                    <span
                        aria-hidden="true"
                        className="block h-1 w-full bg-[#D97706]"
                    />

                    {/* Brand Logo Header */}
                    <div className="flex h-16 items-center justify-between border-b border-[#E2E6EC] bg-[#FFFFFF] px-6">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#111827]"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E6EC] bg-[#FEF3C7] text-[#B45309]">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                            <span>
                                Uni<span className="text-[#B45309]">Hub</span>
                            </span>
                        </Link>
                    </div>

                    {/* Role Badge Indicator */}
                    <div className="px-4 py-4">
                        <div className="flex items-center justify-between rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-2.5">
                            <div className="flex items-center gap-2">
                                {isAdmin ? (
                                    <ShieldCheck className="h-4 w-4 text-[#991B1B]" />
                                ) : isFaculty ? (
                                    <ShieldCheck className="h-4 w-4 text-[#92400E]" />
                                ) : (
                                    <UserCheck className="h-4 w-4 text-[#B45309]" />
                                )}
                                <span className="text-xs font-semibold capitalize text-[#111827]">
                                    {isAdmin
                                        ? "Admin Portal"
                                        : isFaculty
                                          ? "Faculty Portal"
                                          : "Student Portal"}
                                </span>
                            </div>
                            <span
                                title="Active session"
                                className="h-2 w-2 rounded-full bg-[#B45309]"
                            />
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="space-y-1 px-3 pb-4">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isRootDashboard =
                                item.href === "/dashboard/admin" ||
                                item.href === "/dashboard/student" ||
                                item.href === "/dashboard/faculty";
                            const isActive =
                                pathname === item.href ||
                                (!isRootDashboard && pathname?.startsWith(`${item.href}/`));

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                                        isActive
                                            ? "border border-[#B45309]/40 bg-[#FEF3C7] text-[#92400E]"
                                            : "border border-transparent text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon
                                            className={`h-4 w-4 ${
                                                isActive ? "text-[#B45309]" : "text-[#6B7280]"
                                            }`}
                                        />
                                        <span>{item.name}</span>
                                    </div>
                                    {isActive && (
                                        <ChevronRight className="h-3.5 w-3.5 text-[#B45309]" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* User Footer Profile & SignOut */}
                <div className="border-t border-[#E2E6EC] bg-[#FFFFFF] p-3">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2.5">
                        <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FEF3C7] text-xs font-bold uppercase text-[#92400E]">
                                {user?.name ? user.name[0] : "U"}
                            </div>
                            <div className="truncate">
                                <p className="truncate text-xs font-bold text-[#111827]">
                                    {user?.name || "User Account"}
                                </p>
                                <p className="truncate text-[10px] text-[#4B5563]">
                                    {user?.email}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            title="Sign Out"
                            aria-label="Sign Out"
                            className="shrink-0 rounded-lg border border-transparent p-1.5 text-[#4B5563] transition-colors hover:border-[#E2E6EC] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}