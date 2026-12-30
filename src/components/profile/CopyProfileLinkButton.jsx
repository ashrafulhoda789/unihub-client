"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function CopyProfileLinkButton() {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#eaece2] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#F5F7FA]"
        >
            {copied ? (
                <>
                    <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    Copied
                </>
            ) : (
                <>
                    <Link2 className="h-3.5 w-3.5 text-[#B45309]" />
                    Copy Link
                </>
            )}
        </button>
    );
}