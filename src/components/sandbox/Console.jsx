/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useRef } from "react";
import { Terminal, CornerDownLeft, RotateCcw } from "lucide-react";

export default function ConsoleOutput({
    output,
    isRunning,
    error,
    isWaitingForInput,
    inputPromptText = "Enter input and press Enter:",
    onSubmitInput,
    onCancelInput,
    onClearConsole,
}) {
    const [currentLine, setCurrentLine] = useState("");
    const [submittedInputs, setSubmittedInputs] = useState([]);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isWaitingForInput) {
            inputRef.current?.focus();
        } else {
            setSubmittedInputs([]);
            setCurrentLine("");
        }
    }, [isWaitingForInput]);

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            const value = currentLine;
            setSubmittedInputs((prev) => [...prev, value]);
            setCurrentLine("");
            onSubmitInput?.(value);
        } else if (e.key === "Escape") {
            onCancelInput?.();
        }
    };

    return (
        <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F7FA] font-mono text-xs text-[#111827]">
            {/* Header */}
            <div className="flex shrink-0 select-none items-center justify-between border-b border-[#E2E6EC] bg-[#ECEFF4] px-4 py-2.5 text-[#4B5563]">
                <div className="flex items-center gap-2">
                    <Terminal className="h-3.5 w-3.5 text-[#B45309]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                        Console
                    </span>
                    {isWaitingForInput && (
                        <span className="rounded-full border border-[#B45309]/30 bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E]">
                            Awaiting Input
                        </span>
                    )}
                </div>

                {onClearConsole && !isRunning && !isWaitingForInput && (
                    <button
                        type="button"
                        onClick={onClearConsole}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#4B5563] hover:bg-[#FFFFFF] hover:text-[#111827]"
                    >
                        <RotateCcw className="h-3 w-3" />
                        Clear
                    </button>
                )}
            </div>

            {/* Body */}
            <div className="flex-1 space-y-2 overflow-y-auto bg-[#FFFFFF] p-4 text-[#111827]">
                {submittedInputs.length > 0 && (
                    <div className="space-y-1 border-b border-[#E2E6EC] pb-2 text-[11px] text-[#6B7280]">
                        {submittedInputs.map((line, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <span className="text-[#B45309]">#{idx + 1}</span>
                                <span className="font-mono text-[#111827]">{line}</span>
                            </div>
                        ))}
                    </div>
                )}

                {isWaitingForInput ? (
                    <div className="space-y-2">
                        <p className="font-sans text-xs font-semibold text-[#92400E]">
                            {inputPromptText}
                        </p>
                        <div className="flex items-center gap-2 rounded-xl border border-[#B45309] bg-[#FAF8F5] px-3 py-2">
                            <span className="font-bold text-[#B45309]">&gt;</span>
                            <input
                                ref={inputRef}
                                type="text"
                                value={currentLine}
                                onChange={(e) => setCurrentLine(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Type input and press Enter (Esc to cancel)..."
                                className="w-full bg-transparent font-mono text-xs text-[#111827] outline-none placeholder:text-[#9CA3AF]"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    const value = currentLine;
                                    setSubmittedInputs((prev) => [...prev, value]);
                                    setCurrentLine("");
                                    onSubmitInput?.(value);
                                }}
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#B45309] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#92400E]"
                            >
                                Run <CornerDownLeft className="h-3 w-3" />
                            </button>
                        </div>
                        <p className="font-sans text-[11px] text-[#6B7280]">
                            Multiple inputs thakle protita value-r por Enter chapo; sesh hole abar Run chapo ba empty Enter-e execute hobe.
                        </p>
                    </div>
                ) : isRunning ? (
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