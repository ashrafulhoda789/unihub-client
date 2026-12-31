import Link from "next/link";
import { notFound } from "next/navigation";
import {
    FaGraduationCap,
    FaBriefcase,
    FaGithub,
    FaLinkedin,
    FaGlobe,
    FaUsers,
} from "react-icons/fa";
import {
    HiArrowLeft,
    HiBuildingOffice2,
    HiSparkles,
    HiDocumentText,
} from "react-icons/hi2";
import CopyProfileLinkButton from "@/components/profile/CopyProfileLinkButton";
import AvatarLightbox from "@/components/profile/AvatarLightbox";
import { getPublicUserProfile } from "@/lib/api/users";
import { FolderGit } from "lucide-react";

export const dynamic = "force-dynamic";

function normalizeRole(role) {
    return String(role || "").toUpperCase();
}

const justifyStyle = {
    textAlign: "justify",
    textJustify: "inter-word",
};

export default async function PublicProfilePage({ params }) {
    const { userId } = await params;
    const profile = await getPublicUserProfile(userId);

    if (!profile) {
        notFound();
    }

    const role = normalizeRole(profile.role);
    if (role !== "STUDENT" && role !== "FACULTY") {
        notFound();
    }

    const isFaculty = role === "FACULTY";
    const institution =
        profile.institution || profile.university || "University / College not specified";
    const skills = Array.isArray(profile.skills) ? profile.skills : [];
    const interests = Array.isArray(profile.interests) ? profile.interests : [];
    const authoredPitches = Array.isArray(profile.authoredPitches)
        ? profile.authoredPitches
        : [];
    const involvedPitches = Array.isArray(profile.involvedPitches)
        ? profile.involvedPitches
        : [];

    const links = [
        {
            label: "GitHub",
            href: profile.links?.github || profile.githubUrl,
            icon: FaGithub,
        },
        {
            label: "LinkedIn",
            href: profile.links?.linkedin || profile.linkedinUrl,
            icon: FaLinkedin,
        },
        {
            label: "Portfolio",
            href: profile.links?.portfolio || profile.portfolioUrl,
            icon: FaGlobe,
        },
    ].filter((item) => Boolean(item.href));

    const paragraphs = profile.bio
        ? String(profile.bio)
            .split(/\n+/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [];

    return (
        <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-4 sm:py-8 md:px-6">
            {/* Top Navigation */}
            <div className="mb-4 flex items-center justify-between gap-2.5 sm:mb-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#eaece2] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#F3EFE9]"
                >
                    <HiArrowLeft className="h-3.5 w-3.5" />
                    Back
                </Link>
                <CopyProfileLinkButton />
            </div>

            {/* Header Card */}
            <section className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 shadow-sm sm:p-6 md:p-8">
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-6">
                    <div className="min-w-0 flex-1">
                        {/* Avatar + Identity Row */}
                        <div className="flex items-center gap-3.5 sm:items-start sm:gap-4">
                            <AvatarLightbox
                                src={profile.image}
                                alt={profile.name || "User avatar"}
                                fallbackLetter={(profile.name || "U").slice(0, 1).toUpperCase()}
                                roleBadge={isFaculty ? "Faculty Profile" : "Student Profile"}
                            />

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                    <h1 className="truncate text-xl font-bold text-[#111827] sm:text-2xl">
                                        {profile.name}
                                    </h1>
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309]/25 bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] sm:text-xs">
                                        {isFaculty ? (
                                            <FaBriefcase className="h-3 w-3" />
                                        ) : (
                                            <FaGraduationCap className="h-3 w-3" />
                                        )}
                                        {isFaculty ? "Faculty" : "Student"}
                                    </span>
                                    {profile.availability && (
                                        <span className="rounded-full border border-[#eaece2] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#374151] sm:text-xs">
                                            {profile.availability}
                                        </span>
                                    )}
                                </div>

                                {/* Desktop-only inline meta */}
                                <div className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#4B5563] sm:flex">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                                        <HiBuildingOffice2 className="h-4 w-4 text-[#B45309]" />
                                        {institution}
                                    </span>
                                    {profile.department && (
                                        <span>Dept: {profile.department}</span>
                                    )}
                                    {!isFaculty && profile.semester && (
                                        <span>Semester: {profile.semester}</span>
                                    )}
                                    {isFaculty && profile.designation && (
                                        <span>{profile.designation}</span>
                                    )}
                                </div>

                                {profile.headline && (
                                    <p
                                        style={justifyStyle}
                                        className="mt-1 hidden break-words text-sm font-medium text-[#374151] sm:block md:mt-2.5"
                                    >
                                        {profile.headline}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Mobile-only full-width meta stack */}
                        <div className="mt-3.5 space-y-1.5 rounded-xl border border-[#eaece2] bg-white/80 p-3 text-xs text-[#4B5563] sm:hidden">
                            <div className="flex items-start gap-2 font-medium text-[#111827]">
                                <HiBuildingOffice2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                                <span className="leading-snug">{institution}</span>
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 pl-6 text-[11px] text-[#4B5563]">
                                {profile.department && (
                                    <span>Dept: {profile.department}</span>
                                )}
                                {!isFaculty && profile.semester && (
                                    <span>Semester: {profile.semester}</span>
                                )}
                                {isFaculty && profile.designation && (
                                    <span>{profile.designation}</span>
                                )}
                            </div>
                            {profile.headline && (
                                <p
                                    style={justifyStyle}
                                    className="border-t border-[#eaece2] pt-2 break-words text-xs font-medium text-[#374151]"
                                >
                                    {profile.headline}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Links */}
                    {links.length > 0 && (
                        <div
                            className={`grid gap-2 sm:flex sm:flex-wrap ${links.length === 1
                                ? "grid-cols-1"
                                : links.length === 2
                                    ? "grid-cols-2"
                                    : "grid-cols-3"
                                }`}
                        >
                            {links.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#eaece2] bg-white px-3 py-2 text-xs font-semibold text-[#111827] transition-colors hover:border-[#B45309]/40 hover:bg-[#FEF3C7]/40 sm:justify-start"
                                    >
                                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                                        <span className="truncate">{item.label}</span>
                                    </a>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Enhanced Summary Section */}
                {paragraphs.length > 0 && (
                    <div className="mt-5 w-full border-t border-[#eaece2] pt-4 sm:mt-6 sm:pt-5">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
                                <HiDocumentText className="h-4 w-4 text-[#B45309]" />
                                Summary
                            </h2>
                            <span className="text-[10px] font-medium text-[#9CA3AF]">
                                {isFaculty ? "Research & Fit" : "Profile Overview"}
                            </span>
                        </div>

                        <div className="mt-2.5 w-full rounded-xl border-y border-r border-[#eaece2] border-l-4 border-l-[#B45309] bg-white p-3.5 sm:p-5">
                            <p
                                style={{
                                    textAlign: "justify",
                                    textJustify: "inter-word",
                                }}
                                className="w-full break-words text-xs leading-7 text-[#374151] sm:text-sm"
                            >
                                {paragraphs.join(" ")}
                            </p>
                        </div>
                    </div>
                )}
            </section>

            {/* Stats Row */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
                <div className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] sm:gap-2 sm:text-xs">
                        <FolderGit className="h-4 w-4 shrink-0 text-[#B45309]" />
                        <span className="truncate">
                            {isFaculty ? "Initiated" : "Authored"} Pitches
                        </span>
                    </div>
                    <p className="mt-1.5 text-xl font-bold tabular-nums text-[#111827] sm:mt-2 sm:text-2xl">
                        {profile.stats?.authoredPitchesCount ?? authoredPitches.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-5">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] sm:gap-2 sm:text-xs">
                        <FaUsers className="h-4 w-4 shrink-0 text-[#B45309]" />
                        <span className="truncate">
                            {isFaculty ? "Supervised" : "Joined"} Pitches
                        </span>
                    </div>
                    <p className="mt-1.5 text-xl font-bold tabular-nums text-[#111827] sm:mt-2 sm:text-2xl">
                        {profile.stats?.involvedPitchesCount ?? involvedPitches.length}
                    </p>
                </div>
            </div>

            {/* Skills & Interests */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 md:grid-cols-2">
                <section className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-6">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                        <HiSparkles className="h-4 w-4 text-[#B45309]" />
                        Skills
                    </h2>
                    {skills.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                            {skills.map((skill) => (
                                <span
                                    key={skill}
                                    className="rounded-lg border border-[#eaece2] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#111827] sm:px-3"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p style={justifyStyle} className="mt-3 text-xs text-[#6B7280]">
                            No skills listed yet.
                        </p>
                    )}
                </section>

                <section className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-6">
                    <h2 className="text-sm font-bold text-[#111827]">
                        {isFaculty ? "Research & Mentorship Areas" : "Interests"}
                    </h2>
                    {interests.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                            {interests.map((interest) => (
                                <span
                                    key={interest}
                                    className="rounded-lg border border-[#eaece2] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#111827] sm:px-3"
                                >
                                    {interest}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p style={justifyStyle} className="mt-3 text-xs text-[#6B7280]">
                            No interests listed yet.
                        </p>
                    )}
                </section>
            </div>

            {/* Pitches Proof */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 md:grid-cols-2">
                <section className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-6">
                    <h2 className="text-sm font-bold text-[#111827]">
                        {isFaculty ? "Initiated Pitches" : "Authored Pitches"}
                    </h2>
                    {authoredPitches.length > 0 ? (
                        <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
                            {authoredPitches.map((pitch) => (
                                <li
                                    key={pitch._id || pitch.id || pitch.title}
                                    className="rounded-xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:p-3.5"
                                >
                                    <p className="text-sm font-semibold text-[#111827]">
                                        {pitch.title}
                                    </p>
                                    <p className="mt-1 text-xs text-[#6B7280]">
                                        {[pitch.category, pitch.status]
                                            .filter(Boolean)
                                            .join(" • ")}
                                    </p>
                                    {pitch.description && (
                                        <p
                                            style={justifyStyle}
                                            className="mt-1.5 break-words text-xs leading-relaxed text-[#4B5563]"
                                        >
                                            {pitch.description}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={justifyStyle} className="mt-3 text-xs text-[#6B7280]">
                            No pitches to show.
                        </p>
                    )}
                </section>

                <section className="rounded-2xl border border-[#eaece2] bg-white p-4 sm:p-6">
                    <h2 className="text-sm font-bold text-[#111827]">
                        {isFaculty ? "Supervised & Team Pitches" : "Team & Active Pitches"}
                    </h2>
                    {involvedPitches.length > 0 ? (
                        <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
                            {involvedPitches.map((pitch) => (
                                <li
                                    key={pitch._id || pitch.id || pitch.title}
                                    className="rounded-xl border border-[#eaece2] bg-[#FAF8F5] p-3 sm:p-3.5"
                                >
                                    <p className="text-sm font-semibold text-[#111827]">
                                        {pitch.title}
                                    </p>
                                    <p className="mt-1 text-xs text-[#6B7280]">
                                        {[pitch.category, pitch.status]
                                            .filter(Boolean)
                                            .join(" • ")}
                                    </p>
                                    {pitch.description && (
                                        <p
                                            style={justifyStyle}
                                            className="mt-1.5 break-words text-xs leading-relaxed text-[#4B5563]"
                                        >
                                            {pitch.description}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={justifyStyle} className="mt-3 text-xs text-[#6B7280]">
                            No team pitches to show.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}