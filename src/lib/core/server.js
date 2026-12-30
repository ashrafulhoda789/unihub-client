import { redirect } from "next/navigation";
import { getUserToken } from "./session";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const authHeader = async () => {
    const token = await getUserToken();
    return token ? { authorization: `Bearer ${token}` } : {};
};

const HandleStatusCode = async (res, { allowAuthError = false } = {}) => {
    if (res.status === 401) {
        if (allowAuthError) {
            return { unauthorized: true, status: 401, data: [] };
        }
        redirect("/unauthorized");
    }

    if (res.status === 403) {
        if (allowAuthError) {
            return { forbidden: true, status: 403, data: [] };
        }
        redirect("/forbidden");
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

export const serverMutation = async (path, data, method = "POST") => {
    const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(await authHeader()),
        },
        body: JSON.stringify(data),
    });

    return HandleStatusCode(res);
};