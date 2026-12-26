"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client"; // BetterAuth hooks
import {
    Search,
    Menu,
    X,
    Code2,
    GraduationCap,
    LayoutDashboard,
    FolderGit2,
    LogOut,
    ChevronDown,
    ShieldCheck,
    UserCheck
} from "lucide-react";
import Image from "next/image";

export default function Navbar() {
    const router = useRouter();
    const pathName = usePathname();
    const { data: session, isPending, refetch } = useSession(); // Fetch authentication session
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const profileRef = useRef(null);

    const user = session?.user;
    const userRole = (user?.role || "").toLowerCase();

    // Dynamic Dashboard Route based on User Role (Admin, Faculty, Student)
    const dashboardPath = userRole === "admin"
        ? "/dashboard/admin"
        : userRole === "faculty"
            ? "/dashboard/faculty"
            : "/dashboard/student";

    // Re-sync session on route change, auth events, and tab focus
    useEffect(() => {
        refetch?.();
    }, [pathName, refetch]);

    useEffect(() => {
        const handleAuthSync = () => {
            refetch?.();
        };

        window.addEventListener("auth:changed", handleAuthSync);
        window.addEventListener("focus", handleAuthSync);

        return () => {
            window.removeEventListener("auth:changed", handleAuthSync);
            window.removeEventListener("focus", handleAuthSync);
        };
    }, [refetch]);

    useEffect(() => {
        if (!isProfileOpen) return;

        const handleOutsideClick = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [isProfileOpen]);

    // Handle Logout
    const handleSignOut = async () => {
        await signOut({
            fetchOptions: {
                onSuccess: () => {
                    setIsProfileOpen(false);
                    setIsMobileMenuOpen(false);
                    window.dispatchEvent(new Event("auth:changed"));
                    refetch?.();
                    router.refresh();
                    router.push("/auth/login");
                },
            },
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        setIsMobileMenuOpen(false);
        if (!trimmed) {
            router.push("/pitches");
            return;
        }
        router.push(`/pitches?q=${encodeURIComponent(trimmed)}`);
    };

    if (pathName?.startsWith("/dashboard")) {
        return null;
    }

    const isActive = (href) => {
        if (href === "/") return pathName === "/";
        return pathName?.startsWith(href);
    };

    return (
        <header className="sticky top-0 z-50 bg-[var(--bg-root)] border-b border-[var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 gap-4">

                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 shrink-0 group"
                    >
                        <div className="p-2 rounded-lg bg-[var(--bg-section)] text-[var(--accent-primary)] border border-[var(--border-subtle)]">
                            <GraduationCap className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
                                UNI<span className="text-[var(--accent-primary)]">HUB</span>
                            </span>
                            <span className="hidden sm:block mt-0.5 text-xs font-normal text-[var(--text-secondary)]">
                                An academic collaboration platform
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Nav Links */}
                    <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
                        <Link
                            href="/"
                            className={`py-1 transition-colors ${isActive("/")
                                ? "text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                }`}
                        >
                            Home
                        </Link>
                        <Link
                            href="/pitches"
                            className={`py-1 transition-colors flex items-center gap-1.5 ${isActive("/pitches")
                                ? "text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                }`}
                        >
                            <FolderGit2 className="w-4 h-4" /> Pitches
                        </Link>
                        <Link
                            href="/resources"
                            className={`py-1 transition-colors ${isActive("/resources")
                                ? "text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                }`}
                        >
                            Curriculum
                        </Link>
                        <Link
                            href="/sandbox"
                            className={`py-1 transition-colors flex items-center gap-1.5 ${isActive("/sandbox")
                                ? "text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                }`}
                        >
                            <Code2 className="w-4 h-4 text-[var(--accent-primary)]" /> IDE Sandbox
                        </Link>
                    </nav>

                    {/* Action Buttons / Auth Controls */}
                    <div className="hidden lg:flex items-center gap-3">
                        {isPending && !user ? (
                            <div className="h-9 w-24 bg-[var(--bg-section)] border border-[var(--border-subtle)] rounded-lg animate-pulse" />
                        ) : user ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    href={dashboardPath}
                                    className="px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                                </Link>

                                {/* Profile Dropdown Toggle */}
                                <div className="relative" ref={profileRef}>
                                    <button
                                        type="button"
                                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                                        className="flex items-center gap-2 p-1.5 pr-2.5 rounded-lg bg-[var(--bg-section)] hover:bg-[var(--bg-section-alt)] border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors"
                                    >
                                        {user?.image || user?.avatar ? (
                                            <div className="w-7 h-7 rounded-md overflow-hidden border border-[var(--border-subtle)] relative">
                                                <Image
                                                    src={user.image || user.avatar}
                                                    alt={user?.name || "User"}
                                                    width={28}
                                                    height={28}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-7 h-7 rounded-md bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)] flex items-center justify-center font-bold text-xs uppercase">
                                                {user?.name ? user.name[0] : "U"}
                                            </div>
                                        )}
                                        <span className="text-xs font-semibold max-w-[100px] truncate">{user.name}</span>
                                        <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
                                    </button>

                                    {/* Profile Menu Dropdown */}
                                    {isProfileOpen && (
                                        <div className="absolute right-0 mt-2 w-60 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-2 z-50">
                                            <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                                                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
                                                <p className="text-[11px] text-[var(--text-secondary)] truncate">{user.email}</p>

                                                {/* Dynamic Role Badge */}
                                                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)] text-[10px] font-semibold capitalize">
                                                    {userRole === "admin" ? (
                                                        <ShieldCheck className="w-3 h-3 text-[var(--danger-text)]" />
                                                    ) : userRole === "faculty" ? (
                                                        <ShieldCheck className="w-3 h-3 text-[var(--accent-primary)]" />
                                                    ) : (
                                                        <UserCheck className="w-3 h-3 text-[var(--accent-primary)]" />
                                                    )}
                                                    {user.role || "Student"}
                                                </div>
                                            </div>

                                            <Link
                                                href={dashboardPath}
                                                onClick={() => setIsProfileOpen(false)}
                                                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-section)] rounded-lg transition-colors"
                                            >
                                                <LayoutDashboard className="w-4 h-4 text-[var(--accent-primary)]" /> Workspace Dashboard
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={handleSignOut}
                                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)] rounded-lg transition-colors mt-1"
                                            >
                                                <LogOut className="w-4 h-4" /> Sign Out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/auth/login"
                                    className="px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-section)] transition-colors"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/auth/register"
                                    className="px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-lg transition-colors"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-section)]"
                        aria-label="Toggle navigation menu"
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Drawer */}
            {isMobileMenuOpen && (
                <div className="lg:hidden bg-[var(--bg-root)] border-b border-[var(--border-subtle)] px-4 pt-3 pb-6 space-y-2.5">
                    <form onSubmit={handleSearchSubmit} className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search pitches, skills..."
                            className="w-full bg-[var(--bg-section)] border border-[var(--border-subtle)] rounded-lg pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
                        />
                    </form>

                    <Link
                        href="/"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-2 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-section)]"
                    >
                        Home
                    </Link>
                    <Link
                        href="/pitches"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-2 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-section)]"
                    >
                        Open Pitches
                    </Link>
                    <Link
                        href="/resources"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-2 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-section)]"
                    >
                        Curriculum Library
                    </Link>
                    <Link
                        href="/sandbox"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-2 py-2 rounded-lg text-sm font-semibold text-[var(--accent-primary)] hover:bg-[var(--bg-section)]"
                    >
                        IDE Sandbox
                    </Link>

                    <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-2">
                        {user ? (
                            <>
                                <div className="flex items-center gap-3 px-2 py-2 mb-1">
                                    {user?.image || user?.avatar ? (
                                        <div className="w-8 h-8 rounded-md overflow-hidden border border-[var(--border-subtle)] relative">
                                            <Image
                                                src={user.image || user.avatar}
                                                alt={user?.name || "User"}
                                                width={32}
                                                height={32}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-8 h-8 rounded-md bg-[var(--badge-highlight-bg)] text-[var(--badge-highlight-text)] flex items-center justify-center font-bold text-xs uppercase">
                                            {user?.name ? user.name[0] : "U"}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--text-primary)]">{user.name}</p>
                                        <p className="text-[11px] text-[var(--text-secondary)] capitalize">{user.role || "Student"}</p>
                                    </div>
                                </div>

                                <Link
                                    href={dashboardPath}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-full text-center py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-contrast)] font-semibold text-sm rounded-lg flex items-center justify-center gap-2"
                                >
                                    <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    className="w-full py-2.5 text-center text-[var(--danger-text)] bg-[var(--danger-bg)] font-semibold text-sm rounded-lg flex items-center justify-center gap-2"
                                >
                                    <LogOut className="w-4 h-4" /> Sign Out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/auth/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-full text-center py-2 text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-lg font-medium text-sm"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/auth/register"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-full text-center py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-contrast)] rounded-lg font-semibold text-sm"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}