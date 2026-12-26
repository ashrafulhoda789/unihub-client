// src/app/workspace/[id]/page.jsx
import { getPitchById } from "@/lib/api/myPitch";
import WorkspaceView from "./WorkspaceView";
import { getWorkspaceTasks } from "@/lib/api/tasks";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function WorkspacePage({ params }) {
    const { id } = await params;
    const reqHeaders = await headers();

    let session = null;
    try {
        session = await auth.api.getSession({
            headers: reqHeaders,
        });
    } catch (error) {
        console.error("Error fetching workspace session:", error);
    }

    const currentUserId = session?.user?.id || session?.data?.user?.id || null;

    let pitch = null;
    let initialTasks = [];

    try {
        const [pitchSettled, tasksSettled] = await Promise.allSettled([
            getPitchById(id),
            getWorkspaceTasks(id, { headers: reqHeaders }),
        ]);

        if (pitchSettled.status === "fulfilled") {
            const pitchRes = pitchSettled.value;
            pitch = pitchRes?.data || pitchRes?.pitch || pitchRes || null;
        } else {
            console.error("Error fetching pitch details:", pitchSettled.reason);
        }

        if (
            pitch &&
            (pitch._id || pitch.id) &&
            tasksSettled.status === "fulfilled"
        ) {
            const tasksRes = tasksSettled.value;
            const rawTasks =
                tasksRes?.data || tasksRes?.tasks || tasksRes || [];
            initialTasks = Array.isArray(rawTasks) ? rawTasks : [];
        } else if (tasksSettled.status === "rejected") {
            console.error("Error fetching workspace tasks:", tasksSettled.reason);
        }
    } catch (error) {
        console.error("Error loading workspace data:", error);
    }

    if (!pitch || (!pitch._id && !pitch.id)) {
        return (
            <div className="flex min-h-[80vh] w-full items-center justify-center bg-[#FFFFFF] p-6">
                <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 text-center">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-[#78350F]"
                    />
                    <div className="mx-auto inline-flex rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
                        Workspace or Pitch data not found!
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-[#FFFFFF] text-[#111827]">
            <WorkspaceView
                workspace={pitch}
                initialTasks={initialTasks}
                currentUserId={currentUserId}
            />
        </div>
    );
}