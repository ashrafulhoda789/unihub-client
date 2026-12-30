import Link from "next/link";
import { ArrowLeft, UserX } from "lucide-react";

export default function ProfileNotFound() {
    return (
        <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
            <div className="w-full rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-8 shadow-sm">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
                    <UserX className="h-6 w-6" />
                </div>
                <h1 className="text-xl font-bold text-[#111827]">
                    Public profile not available
                </h1>
                <p className="mt-2 text-sm text-[#4B5563]">
                    Ei profile-ta exist kore na, ba eta public view-er jonno available noy.
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#92400E]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to UniHub
                    </Link>
                </div>
            </div>
        </div>
    );
}