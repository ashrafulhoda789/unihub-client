import { redirect } from "next/navigation";
import { getUserSession, getUserToken } from "./session";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const authHeader = async () => {
    const [token, user] = await Promise.all([
        getUserToken(),
        getUserSession(),
    ]);

    const userId = user?.id || user?._id;

    return {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(userId ? { "x-user-id": String(userId) } : {}),
    };
};

const HandleStatusCode = async (res, { allowAuthError = false } = {}) => {
    if (res.status === 401 || res.status === 403) {
        const body = await res.json().catch(() => ({}));
        if (allowAuthError) {
            return {
                unauthorized: res.status === 401,
                forbidden: res.status === 403,
                status: res.status,
                success: false,
                message:
                    body?.message ||
                    body?.error ||
                    (res.status === 401 ? "Unauthorized" : "Forbidden"),
                data: [],
            };
        }
        redirect(res.status === 401 ? "/unauthorized" : "/forbidden");
    }

    return res.json();
};

export const serverFetch = async (path, options = {}) => {
    const {
        allowAuthError = false,
        headers: customHeaders = {},
        ...rest
    } = options;

    const authHeaders = await authHeader();

    const res = await fetch(`${baseUrl}${path}`, {
        cache: "no-store",
        ...rest,
        headers: {
            ...authHeaders,
            ...customHeaders,
        },
    });

    return HandleStatusCode(res, { allowAuthError });
};

export const publicFetch = async (path, options = {}) => {
    const res = await fetch(`${baseUrl}${path}`, {
        next: { revalidate: 60 },
        ...options,
    });

    if (!res.ok) {
        return null;
    }

    return res.json();
};

export const serverMutation = async (path, data, method = "POST", options = {}) => {
    const {
        allowAuthError = false,
        headers: customHeaders = {},
        ...rest
    } = options;

    const authHeaders = await authHeader();

    const res = await fetch(`${baseUrl}${path}`, {
        method,
        ...rest,
        headers: {
            "Content-Type": "application/json",
            ...authHeaders,
            ...customHeaders,
        },
        body: JSON.stringify(data),
    });

    return HandleStatusCode(res, { allowAuthError });
};