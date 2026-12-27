/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useRef, useCallback, memo } from "react";
import {
    Send,
    Lock,
    RefreshCw,
    AlertCircle,
    Loader2,
    MessageSquare,
} from "lucide-react";

const INITIAL_LIMIT = 30;
const ACTIVE_POLL_MS = 4500;
const IDLE_POLL_MS = 12000;
const MAX_MESSAGE_CHARS = 2000;

function normalizeMessage(raw, fallbackStatus = "sent") {
    return {
        id: String(raw?._id || raw?.id || raw?.clientTempId),
        clientTempId: raw?.clientTempId ? String(raw.clientTempId) : null,
        senderId: String(raw?.senderId || raw?.sender?.id || raw?.userId || ""),
        senderName:
            raw?.senderName ||
            raw?.sender?.name ||
            raw?.userName ||
            "Member",
        senderRole:
            raw?.senderRole ||
            raw?.roleInTeam ||
            raw?.sender?.role ||
            "Member",
        body: String(raw?.body || raw?.message || raw?.text || ""),
        createdAt: raw?.createdAt || new Date().toISOString(),
        status: raw?.status || fallbackStatus,
    };
}

function formatTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const MessageRow = memo(function MessageRow({ msg, isOwn, onRetry }) {
    return (
        <div
            className={`flex flex-col ${isOwn ? "items-end" : "items-start"
                }`}
        >
            <div className="mb-1 flex items-center gap-2 text-[11px] text-[#6B7280]">
                <span className="font-semibold text-[#111827]">
                    {isOwn ? "You" : msg.senderName}
                </span>
                <span className="rounded border border-[#E2E6EC] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563]">
                    {msg.senderRole}
                </span>
                <span>{formatTime(msg.createdAt)}</span>
            </div>

            <div
                className={`max-w-[85%] rounded-2xl border px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap ${isOwn
                        ? "border-[#B45309]/30 bg-[#FEF3C7] text-[#111827]"
                        : "border-[#E2E6EC] bg-[#FFFFFF] text-[#111827]"
                    }`}
            >
                {msg.body}
            </div>

            {msg.status === "sending" && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#6B7280]">
                    <Loader2 className="h-3 w-3 animate-spin text-[#B45309]" />
                    Sending...
                </span>
            )}

            {msg.status === "failed" && (
                <button
                    type="button"
                    onClick={() => onRetry(msg)}
                    className="mt-1 inline-flex items-center gap-1 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
                >
                    <AlertCircle className="h-3 w-3" />
                    Failed — Retry
                </button>
            )}
        </div>
    );
});

export default function WorkspaceChatPanel({
    workspaceId,
    currentUserId,
    isMember,
    membersCount = 0,
}) {
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const [hasMoreOlder, setHasMoreOlder] = useState(false);
    const [accessDenied, setAccessDenied] = useState(!isMember);
    const [endpointUnavailable, setEndpointUnavailable] = useState(false);
    const [error, setError] = useState(null);
    const [isSending, setIsSending] = useState(false);

    const listRef = useRef(null);
    const cursorRef = useRef(null);
    const oldestCursorRef = useRef(null);
    const inFlightRef = useRef(false);
    const idleStreakRef = useRef(0);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    const mergeMessages = useCallback((incoming, mode = "append") => {
        setMessages((prev) => {
            const byId = new Map();
            const tempIndexByClientId = new Map();

            const put = (item) => {
                if (item.clientTempId) {
                    tempIndexByClientId.set(item.clientTempId, item.id);
                }
                byId.set(item.id, item);
            };

            prev.forEach(put);

            for (const raw of incoming) {
                const norm = normalizeMessage(raw, "sent");
                if (norm.clientTempId && byId.has(norm.clientTempId)) {
                    byId.delete(norm.clientTempId);
                }
                const existing = byId.get(norm.id);
                if (!existing || existing.status === "sending" || existing.status === "failed") {
                    byId.set(norm.id, norm);
                }
            }

            const arr = Array.from(byId.values());
            arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

            if (arr.length > 0) {
                oldestCursorRef.current = arr[0].id;
                const lastSent = [...arr].reverse().find((m) => m.status === "sent");
                if (lastSent) cursorRef.current = lastSent.id;
            }

            if (mode === "initial" && listRef.current) {
                requestAnimationFrame(() => {
                    if (listRef.current) {
                        listRef.current.scrollTop = listRef.current.scrollHeight;
                    }
                });
            }

            return arr;
        });
    }, []);

    const fetchMessages = useCallback(
        async ({ mode = "initial" } = {}) => {
            if (!workspaceId || !isMember || accessDenied) return;
            if (inFlightRef.current) return;

            inFlightRef.current = true;
            if (mode === "initial") setLoading(true);
            if (mode === "older") setLoadingOlder(true);

            try {
                const params = new URLSearchParams({ limit: String(INITIAL_LIMIT) });
                if (mode === "poll" && cursorRef.current) {
                    params.set("after", cursorRef.current);
                }
                if (mode === "older" && oldestCursorRef.current) {
                    params.set("before", oldestCursorRef.current);
                }

                const res = await fetch(
                    `/api/workspaces/${encodeURIComponent(workspaceId)}/messages?${params.toString()}`,
                    {
                        method: "GET",
                        credentials: "same-origin",
                        cache: "no-store",
                    }
                );

                if (res.status === 403 || res.status === 401) {
                    if (mountedRef.current) setAccessDenied(true);
                    return;
                }

                if (res.status === 404) {
                    if (mountedRef.current) {
                        setEndpointUnavailable(true);
                        if (mode !== "poll") {
                            setError("Chat endpoint not available for this workspace.");
                        }
                    }
                    return;
                }

                if (!res.ok) {
                    throw new Error(`Failed to sync chat (${res.status})`);
                }

                const data = await res.json();
                const list = Array.isArray(data)
                    ? data
                    : data?.messages || data?.data || [];

                if (!mountedRef.current) return;

                if (mode === "poll") {
                    if (list.length > 0) {
                        idleStreakRef.current = 0;
                        mergeMessages(list, "poll");
                    } else {
                        idleStreakRef.current += 1;
                    }
                } else if (mode === "older") {
                    setHasMoreOlder(list.length >= INITIAL_LIMIT);
                    const el = listRef.current;
                    const prevHeight = el ? el.scrollHeight : 0;
                    mergeMessages(list, "older");
                    if (el) {
                        requestAnimationFrame(() => {
                            el.scrollTop = el.scrollHeight - prevHeight;
                        });
                    }
                } else {
                    setHasMoreOlder(list.length >= INITIAL_LIMIT);
                    mergeMessages(list, "initial");
                }

                setError(null);
            } catch (err) {
                if (mountedRef.current && mode !== "poll") {
                    setError(err?.message || "Unable to load messages.");
                }
            } finally {
                inFlightRef.current = false;
                if (mountedRef.current) {
                    setLoading(false);
                    setLoadingOlder(false);
                }
            }
        },
        [workspaceId, isMember, accessDenied, mergeMessages]
    );

    // Initial mount load (only when Chat tab is mounted)
    useEffect(() => {
        if (!isMember) {
            setAccessDenied(true);
            setLoading(false);
            return;
        }
        fetchMessages({ mode: "initial" });
    }, [isMember, fetchMessages]);

    // Visibility-aware adaptive polling
    useEffect(() => {
        if (!isMember || accessDenied || endpointUnavailable) return;

        let timerId = null;
        let cancelled = false;

        const scheduleNext = () => {
            if (cancelled || endpointUnavailable) return;
            const delay =
                idleStreakRef.current >= 3 ? IDLE_POLL_MS : ACTIVE_POLL_MS;
            timerId = setTimeout(async () => {
                if (cancelled || endpointUnavailable) return;
                if (document.visibilityState === "visible") {
                    await fetchMessages({ mode: "poll" });
                }
                scheduleNext();
            }, delay);
        };

        const handleVisibility = () => {
            if (endpointUnavailable) return;
            if (document.visibilityState === "visible") {
                idleStreakRef.current = 0;
                fetchMessages({ mode: "poll" });
            }
        };

        document.addEventListener("visibilitychange", handleVisibility);
        scheduleNext();

        return () => {
            cancelled = true;
            if (timerId) clearTimeout(timerId);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [isMember, accessDenied, endpointUnavailable, fetchMessages]);

    const sendPayload = useCallback(
        async (bodyText, existingTempId = null) => {
            const tempId = existingTempId || `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

            if (!existingTempId) {
                const optimisticMsg = normalizeMessage(
                    {
                        clientTempId: tempId,
                        senderId: currentUserId || "",
                        senderName: "You",
                        senderRole: "Member",
                        body: bodyText,
                        createdAt: new Date().toISOString(),
                        status: "sending",
                    },
                    "sending"
                );
                setMessages((prev) => [...prev, optimisticMsg]);
                requestAnimationFrame(() => {
                    if (listRef.current) {
                        listRef.current.scrollTop = listRef.current.scrollHeight;
                    }
                });
            } else {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === existingTempId ? { ...m, status: "sending" } : m
                    )
                );
            }

            setIsSending(true);
            try {
                const res = await fetch(
                    `/api/workspaces/${encodeURIComponent(workspaceId)}/messages`,
                    {
                        method: "POST",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            body: bodyText,
                            clientTempId: tempId,
                        }),
                    }
                );

                if (res.status === 403 || res.status === 401) {
                    setAccessDenied(true);
                    return;
                }

                if (!res.ok) {
                    throw new Error("Send failed");
                }

                const data = await res.json();
                const saved = normalizeMessage(data?.data || data?.message || data, "sent");
                saved.clientTempId = tempId;

                idleStreakRef.current = 0;
                mergeMessages([saved], "poll");
            } catch {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === tempId ? { ...m, status: "failed" } : m
                    )
                );
            } finally {
                if (mountedRef.current) setIsSending(false);
            }
        },
        [workspaceId, currentUserId, mergeMessages]
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = draft.trim();
        if (!trimmed || isSending || accessDenied) return;
        setDraft("");
        await sendPayload(trimmed);
    };

    const handleRetry = useCallback(
        (msg) => {
            if (!msg?.body) return;
            sendPayload(msg.body, msg.id);
        },
        [sendPayload]
    );

    if (accessDenied || !isMember) {
        return (
            <div className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-8 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]">
                    <Lock className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#111827]">
                    Members-Only Workspace Chat
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-[#4B5563]">
                    Only assigned workspace members and the supervisor can read or send messages in this room.
                </p>
            </div>
        );
    }

    return (
        <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FFFFFF]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E2E6EC] bg-[#FAF8F5] px-4 py-3">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]">
                        <MessageSquare className="h-4 w-4" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-[#111827]">
                            Workspace Discussion
                        </h2>
                        <p className="text-[11px] text-[#6B7280]">
                            Scoped to this workspace · {membersCount} members
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        idleStreakRef.current = 0;
                        fetchMessages({ mode: "poll" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:border-[#B45309] hover:text-[#92400E]"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Sync
                </button>
            </div>

            {/* Messages Area */}
            <div
                ref={listRef}
                className="flex-1 space-y-4 overflow-y-auto bg-[#FAF8F5]/50 p-4"
            >
                {hasMoreOlder && (
                    <div className="text-center">
                        <button
                            type="button"
                            disabled={loadingOlder}
                            onClick={() => fetchMessages({ mode: "older" })}
                            className="rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#4B5563] hover:border-[#B45309] hover:text-[#92400E] disabled:opacity-50"
                        >
                            {loadingOlder ? "Loading..." : "Load older messages"}
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="flex h-full items-center justify-center text-xs text-[#6B7280]">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#B45309]" />
                        Loading workspace chat...
                    </div>
                ) : error ? (
                    <div className="rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-center text-xs text-[#991B1B]">
                        <p className="mb-2 font-medium">{error}</p>
                        <button
                            type="button"
                            onClick={() => fetchMessages({ mode: "initial" })}
                            className="rounded-lg bg-[#991B1B] px-3 py-1 font-semibold text-[#FFFFFF]"
                        >
                            Retry
                        </button>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center text-xs text-[#6B7280]">
                        <p className="font-semibold text-[#111827]">
                            No messages yet
                        </p>
                        <p className="mt-1">
                            Start the conversation for this workspace.
                        </p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <MessageRow
                            key={msg.id}
                            msg={msg}
                            isOwn={
                                Boolean(currentUserId) &&
                                msg.senderId === String(currentUserId)
                            }
                            onRetry={handleRetry}
                        />
                    ))
                )}
            </div>

            {/* Composer */}
            <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-[#E2E6EC] bg-[#FFFFFF] p-3"
            >
                <input
                    type="text"
                    value={draft}
                    maxLength={MAX_MESSAGE_CHARS}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message to your workspace team..."
                    className="flex-1 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF]"
                />
                <button
                    type="submit"
                    disabled={!draft.trim() || isSending}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                >
                    <Send className="h-4 w-4" />
                    Send
                </button>
            </form>
        </div>
    );
}