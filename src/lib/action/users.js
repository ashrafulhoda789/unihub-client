"use server";

import { headers } from "next/headers";
import { auth } from "../auth";
import { revalidatePath } from "next/cache";
import { serverMutation } from "../core/server";

export const updateUserRole = async (userId, role) => {
    const data = await auth.api.setRole({
        body: {
            userId: userId,
            role: role,
        },
        headers: await headers(),
    });

    revalidatePath("/dashboard/admin/user-management");

    return data;
};

export const updateUserProfile = async (formData) => {
    return serverMutation("/api/users", formData, "PATCH");
};

export const updatePublicProfile = async (payload) => {
    const userId = payload?.userId;
    const result = await serverMutation(
        "/api/users/profile",
        payload,
        "PATCH",
        { allowAuthError: true }
    );

    const isOk =
        result &&
        !result.unauthorized &&
        !result.forbidden &&
        result.success !== false;

    if (isOk) {
        if (userId) {
            revalidatePath(`/profile/${userId}`);
        }
        revalidatePath("/dashboard/student");
        revalidatePath("/dashboard/faculty");
    }

    return result;
};