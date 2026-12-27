import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getPitchById } from "@/lib/api/myPitch";

const RAW_API_BASE = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
const UPSTREAM_API_BASE = RAW_API_BASE
    ? RAW_API_BASE.endsWith("/api")
        ? RAW_API_BASE
        : `${RAW_API_BASE}/api`
    : "";
const INTERNAL_SECRET = process.env.INTERNAL_API_SECRET || "";

function extractId(value) {
    if (!value) return null;
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (typeof value === "object") {
        return (
            extractId(value._id) ||
            extractId(value.id) ||
            extractId(value.$oid)
        );
    }
    return null;
}

function extractUserId(session) {
    return (
        extractId(session?.user?.id) ||
        extractId(session?.data?.user?.id) ||
        extractId(session?.session?.userId) ||
        extractId(session?.user?._id) ||
        null
    );
}

function isWorkspaceMember(pitch, userId) {
    if (!pitch || !userId) return false;
    const uid = String(userId);
    const supervisorId = extractId(pitch?.supervisorId);
    if (supervisorId && supervisorId === uid) return true;
    const members = Array.isArray(pitch?.members) ? pitch.members : [];
    return members.some((m) => {
        const memberId = extractId(m?.userId) || extractId(m?.id);
        return memberId && memberId === uid;
    });
}

function getMemberRole(pitch, userId) {
    if (!pitch || !userId) return "Member";
    const uid = String(userId);
    const supervisorId = extractId(pitch?.supervisorId);
    if (supervisorId && supervisorId === uid) return "Supervisor";
    const members = Array.isArray(pitch?.members) ? pitch.members : [];
    const found = members.find((m) => {
        const memberId = extractId(m?.userId) || extractId(m?.id);
        return memberId && memberId === uid;
    });
    return found?.roleInTeam || found?.role || "Member";
}

function buildHeaders(reqHeaders, authz, includeJson = false) {
    const cookie = reqHeaders.get("cookie") || "";
    return {
        ...(includeJson ? { "Content-Type": "application/json" } : {}),
        ...(cookie ? { cookie } : {}),
        "x-user-id": authz.userId,
        "x-user-name": authz.userName,
        ...(INTERNAL_SECRET ? { "x-internal-secret": INTERNAL_SECRET } : {}),
    };
}

async function authorizeWorkspace(workspaceId, reqHeaders) {
    const session = await auth.api.getSession({ headers: reqHeaders });
    const userId = extractUserId(session);
    if (!userId) {
        return { ok: false, status: 401, error: "Unauthorized" };
    }

    const pitchRes = await getPitchById(workspaceId);
    const pitch = pitchRes?.data || pitchRes?.pitch || pitchRes;
    if (!pitch || (!pitch._id && !pitch.id && !pitch.workspaceId)) {
        return { ok: false, status: 404, error: "Workspace not found" };
    }

    if (!isWorkspaceMember(pitch, userId)) {
        return { ok: false, status: 403, error: "Workspace members only" };
    }

    return {
        ok: true,
        userId: String(userId),
        userName: session?.user?.name || session?.data?.user?.name || "Member",
        role: getMemberRole(pitch, userId),
    };
}

export async function GET(request, context) {
    try {
        const { id } = await context.params;
        const reqHeaders = await headers();
        const authz = await authorizeWorkspace(id, reqHeaders);
        if (!authz.ok) {
            return NextResponse.json({ error: authz.error }, { status: authz.status });
        }

        if (!UPSTREAM_API_BASE) {
            return NextResponse.json(
                { error: "Backend messages endpoint not configured" },
                { status: 501 }
            );
        }

        const { searchParams } = new URL(request.url);
        const query = new URLSearchParams();
        for (const key of ["limit", "after", "before"]) {
            const val = searchParams.get(key);
            if (val) query.set(key, val);
        }

        const qs = query.toString();
        const url = `${UPSTREAM_API_BASE}/workspaces/${encodeURIComponent(id)}/messages${qs ? `?${qs}` : ""}`;
        const upstream = await fetch(url, {
            method: "GET",
            headers: buildHeaders(reqHeaders, authz, false),
            cache: "no-store",
        });

        const text = await upstream.text();
        return new NextResponse(text, {
            status: upstream.status,
            headers: {
                "Content-Type": upstream.headers.get("content-type") || "application/json",
            },
        });
    } catch (err) {
        console.error("GET workspace messages error:", err);
        return NextResponse.json(
            { error: "Failed to load workspace messages" },
            { status: 500 }
        );
    }
}

export async function POST(request, context) {
    try {
        const { id } = await context.params;
        const reqHeaders = await headers();
        const authz = await authorizeWorkspace(id, reqHeaders);
        if (!authz.ok) {
            return NextResponse.json({ error: authz.error }, { status: authz.status });
        }

        if (!UPSTREAM_API_BASE) {
            return NextResponse.json(
                { error: "Backend messages endpoint not configured" },
                { status: 501 }
            );
        }

        const payload = await request.json().catch(() => null);
        const body = typeof payload?.body === "string" ? payload.body.trim() : "";
        if (!body) {
            return NextResponse.json({ error: "Message body is required" }, { status: 400 });
        }
        if (body.length > 2000) {
            return NextResponse.json(
                { error: "Message exceeds 2000 characters" },
                { status: 400 }
            );
        }

        const url = `${UPSTREAM_API_BASE}/workspaces/${encodeURIComponent(id)}/messages`;
        const upstream = await fetch(url, {
            method: "POST",
            headers: buildHeaders(reqHeaders, authz, true),
            body: JSON.stringify({
                body,
                clientTempId: payload?.clientTempId || null,
                senderName: authz.userName,
            }),
        });

        const text = await upstream.text();
        return new NextResponse(text, {
            status: upstream.status,
            headers: {
                "Content-Type": upstream.headers.get("content-type") || "application/json",
            },
        });
    } catch (err) {
        console.error("POST workspace message error:", err);
        return NextResponse.json(
            { error: "Failed to send workspace message" },
            { status: 500 }
        );
    }
}