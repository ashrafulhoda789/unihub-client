import ProfileFormSection from "@/components/dashboard/profile/ProfileFormSection";
import PasswordFormSection from "@/components/dashboard/profile/PasswordFormSection";
import { allUsers, getPublicUserProfile } from "@/lib/api/users";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import PublicProfileSection from "@/components/profile/PublicProfileSection";

export default async function ProfilePage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    const currentUserId = session?.session?.userId || session?.user?.id;
    const users = await allUsers();

    const userData = Array.isArray(users)
        ? users.find(
            (u) =>
                String(u?._id || u?.id || "") ===
                String(currentUserId || "")
        )
        : null;

    const currentUser = userData || session?.user || null;
    const role = String(currentUser?.role || "").toUpperCase();
    const isStudentOrFaculty = role === "STUDENT" || role === "FACULTY";

    const publicProfile =
        isStudentOrFaculty && currentUserId
            ? await getPublicUserProfile(currentUserId)
            : null;

    return (
        <div className="mx-auto max-w-350 space-y-8 bg-[#FFFFFF] pb-10 text-[#111827]">
            <div className="border-b border-[#E2E6EC] pb-4">
                <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
                    Profile <span className="text-[#B45309]">Settings</span>
                </h1>
                <p className="mt-1 text-sm text-[#4B5563]">
                    Manage your account information and security settings.
                </p>
            </div>

            <ProfileFormSection initialUser={currentUser} />

            {isStudentOrFaculty && currentUserId && (
                <PublicProfileSection
                    userId={String(currentUserId)}
                    role={role}
                    initialProfile={publicProfile}
                    fallbackUser={currentUser}
                />
            )}

            <PasswordFormSection />
        </div>
    );
}