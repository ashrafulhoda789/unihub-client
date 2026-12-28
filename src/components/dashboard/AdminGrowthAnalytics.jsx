"use client";

import { useState, useMemo } from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts";
import { TrendingUp } from "lucide-react";

function formatShortDate(value) {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
}

function normalizeSeriesRows(rawRows, daysCount) {
    const today = new Date();
    const dataMap = new Map();

    for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        const label = d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
        dataMap.set(key, {
            key,
            date: label,
            users: 0,
            resources: 0,
        });
    }

    if (Array.isArray(rawRows)) {
        for (const row of rawRows) {
            const rawDate =
                row?.date || row?.day || row?._id || row?.createdAt || "";
            const parsed = new Date(rawDate);
            const key = Number.isNaN(parsed.getTime())
                ? String(rawDate).slice(0, 10)
                : parsed.toISOString().slice(0, 10);

            const target = dataMap.get(key);
            if (target) {
                target.users += Number(row?.users ?? row?.newUsers ?? 0) || 0;
                target.resources +=
                    Number(
                        row?.resources ??
                        row?.uploadedResources ??
                        row?.resourceCount ??
                        0
                    ) || 0;
            }
        }
    }

    return Array.from(dataMap.values()).map(({ date, users, resources }) => ({
        date,
        users,
        resources,
    }));
}

export default function AdminGrowthAnalytics({
    growthSeries = null,
    users = [],
    resources = [],
}) {
    const [timeRange, setTimeRange] = useState("7days"); // 7days or 30days

    const chartData = useMemo(() => {
        const daysCount = timeRange === "7days" ? 7 : 30;
        const bffRows =
            timeRange === "7days"
                ? growthSeries?.["7d"] || growthSeries?.last7Days || growthSeries?.days7
                : growthSeries?.["30d"] || growthSeries?.last30Days || growthSeries?.days30;

        if (Array.isArray(bffRows) && bffRows.length > 0) {
            return normalizeSeriesRows(bffRows, daysCount);
        }

        // Fallback when BFF series isn't supplied
        const dataMap = {};
        const today = new Date();

        for (let i = daysCount - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            });
            dataMap[dateStr] = { date: dateStr, users: 0, resources: 0 };
        }

        users.forEach((user) => {
            const dateStr = formatShortDate(user?.createdAt || user?.created_at);
            if (dateStr && dataMap[dateStr]) {
                dataMap[dateStr].users += 1;
            }
        });

        resources.forEach((res) => {
            const dateStr = formatShortDate(res?.createdAt || res?.created_at);
            if (dateStr && dataMap[dateStr]) {
                dataMap[dateStr].resources += 1;
            }
        });

        return Object.values(dataMap);
    }, [growthSeries, users, resources, timeRange]);

    return (
        <div className="flex flex-col justify-between rounded-2xl border border-[#eaece2] bg-[#FFFFFF] p-4 text-[#111827] sm:p-6">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-[#111827] sm:text-base">
                        <TrendingUp className="h-5 w-5 text-[#B45309]" /> Platform
                        Growth Analytics
                    </h2>
                    <p className="mt-0.5 text-xs text-[#4B5563]">
                        Overview of user registrations and resource uploads over
                        time.
                    </p>
                </div>
                <div className="flex items-center self-start rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] p-1 sm:self-auto">
                    <button
                        type="button"
                        onClick={() => setTimeRange("7days")}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${timeRange === "7days"
                                ? "bg-[#B45309] text-[#FFFFFF]"
                                : "text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]"
                            }`}
                    >
                        Last 7 Days
                    </button>
                    <button
                        type="button"
                        onClick={() => setTimeRange("30days")}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${timeRange === "30days"
                                ? "bg-[#B45309] text-[#FFFFFF]"
                                : "text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]"
                            }`}
                    >
                        Last 30 Days
                    </button>
                </div>
            </div>

            {/* Chart Container */}
            <div className="h-72 w-full rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-2 sm:p-3">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E2E6EC"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="date"
                            stroke="#6B7280"
                            fontSize={11}
                            tickLine={false}
                        />
                        <YAxis
                            stroke="#6B7280"
                            fontSize={11}
                            tickLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#FFFFFF",
                                borderColor: "#D1D5DB",
                                borderRadius: "0.75rem",
                                fontSize: "12px",
                                color: "#111827",
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="users"
                            name="New Users"
                            stroke="#B45309"
                            strokeWidth={2}
                            fill="#FEF3C7"
                            fillOpacity={0.75}
                        />
                        <Area
                            type="monotone"
                            dataKey="resources"
                            name="Resources"
                            stroke="#78350F"
                            strokeWidth={2}
                            fill="#F5F7FA"
                            fillOpacity={0.85}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Chart Legend */}
            <div className="mt-4 flex items-center justify-center gap-6 border-t border-[#E2E6EC] pt-4 text-xs font-medium text-[#4B5563]">
                <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#B45309]" /> New
                    Users
                </span>
                <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#78350F]" />{" "}
                    Uploaded Resources
                </span>
            </div>
        </div>
    );
}