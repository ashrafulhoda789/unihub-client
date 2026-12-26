import { getUserList } from "@/lib/api/users";
import { Users } from "lucide-react";
import UserTableClient from "./UserTableClient";

export default async function UserManagementPage() {
    const data = await getUserList();
    const users = data?.users || [];

    return (
        <div className="mx-auto max-w-350 space-y-6 bg-[#FFFFFF]  text-[#111827] ">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                    <h1 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#111827] sm:text-xl">
                        <Users className="h-5 w-5 shrink-0 text-[#B45309] sm:h-6 sm:w-6" />
                        <span>
                            User <span className="text-[#B45309]">Management</span>
                        </span>
                    </h1>
                    <p className="mt-1 text-xs text-[#4B5563]">
                        Manage platform users, inspect profiles, and update access roles.
                    </p>
                </div>
                <div className="flex items-center self-start sm:self-auto">
                    <span className="rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-1.5 text-xs font-semibold text-[#92400E]">
                        Total Users: {users.length}
                    </span>
                </div>
            </div>

            {/* Users Table & Client Component */}
            <UserTableClient users={users} />
        </div>
    );
}