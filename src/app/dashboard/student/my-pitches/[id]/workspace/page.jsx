// src/app/workspace/[id]/page.jsx
import { getPitchById } from "@/lib/api/myPitch";
import WorkspaceView from "./WorkspaceView";
import { getWorkspaceTasks } from "@/lib/api/tasks";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function WorkspacePage({ params }) {
    const { id } = await params;
    const reqHeaders = await headers();

    const session = await auth.api.getSession({
        headers: reqHeaders,
    });

    const currentUserId =
        session?.user?.id ||
        session?.data?.user?.id ||
        session?.user?._id ||
        null;

    let pitch = null;
    let initialTasks = [];

    try {
        const pitchRes = await getPitchById(id);
        pitch = pitchRes?.data || pitchRes?.pitch || pitchRes;

        if (pitch && (pitch._id || pitch.id)) {
            const tasksRes = await getWorkspaceTasks(id, {
                headers: reqHeaders,
            });
            initialTasks = Array.isArray(tasksRes)
                ? tasksRes
                : tasksRes?.data || tasksRes?.tasks || [];
        }
    } catch (error) {
        console.error("Error fetching pitch details:", error);
    }

    if (!pitch || (!pitch._id && !pitch.id)) {
        return (
            <div className="flex min-h-[80vh] items-center justify-center bg-[#FFFFFF] p-4 text-[#111827]">
                <div className="relative overflow-hidden rounded-2xl border border-[#991B1B]/30 bg-[#FEF2F2] px-6 py-4 text-sm font-semibold text-[#991B1B]">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                    />
                    Workspace or Pitch data not found!
                </div>
            </div>
        );
    }

    return (
        <WorkspaceView
            workspace={pitch}
            initialTasks={initialTasks}
            currentUserId={currentUserId ? String(currentUserId) : null}
        />
    );
}