import { headers } from "next/headers";
import { auth } from "../auth";
import { publicFetch, serverFetch } from "../core/server";

export const getUserList = async () => {
    const users = await auth.api.listUsers({
        query: {
            sortBy: "createdAt",
            sortDirection: "desc",
        },
        headers: await headers(),
    });

    return users;
};

export const allUsers = async () => {
    return serverFetch("/api/users");
};

export const getPublicUserProfile = async (userId) => {
    if (!userId) return null;

    const encodedId = encodeURIComponent(String(userId).trim());
    const response = await publicFetch(`/api/users/${encodedId}/public-profile`, {
        next: { revalidate: 30 },
    });

    if (!response) return null;
    if (response?.success === false) return null;

    return response?.data ?? response;
};