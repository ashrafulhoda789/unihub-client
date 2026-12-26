"use client";

import { Terminal } from "lucide-react";

export default function ConsoleOutput({ output, isRunning, error }) {
    return (
        <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F7FA] font-mono text-xs text-[#111827]">
            {/* Header */}
            <div className="flex shrink-0 select-none items-center gap-2 border-b border-[#E2E6EC] bg-[#ECEFF4] px-4 py-2.5 text-[#4B5563]">
                <Terminal className="h-3.5 w-3.5 text-[#B45309]" />
                <span className="text-[11px] font-bold uppercase tracking-wider">
                    Console Output
                </span>
            </div>

            {/* Output Body */}
            <div className="flex-1 overflow-y-auto bg-[#FFFFFF] p-4 text-[#111827]">
                {isRunning ? (
                    <p className="inline-flex items-center gap-2 rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-3 py-1.5 font-sans text-xs font-semibold text-[#92400E]">
                        Running code...
                    </p>
                ) : error ? (
                    <pre className="whitespace-pre-wrap rounded-xl border border-[#E2E6EC] bg-[#FEF2F2] p-3.5 font-mono text-xs text-[#991B1B]">
                        {error}
                    </pre>
                ) : (
                    <pre className="whitespace-pre-wrap font-mono text-xs text-[#374151]">
                        {output || "No output yet."}
                    </pre>
                )}
            </div>
        </div>
    );
}