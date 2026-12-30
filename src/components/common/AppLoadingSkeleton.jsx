export function AppLoadingSkeleton({ variant = "dashboard" }) {
    if (variant === "profile") {
        return (
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:px-6">
                <div className="flex items-center justify-between">
                    <div className="h-9 w-24 animate-pulse rounded-xl bg-[#EAECE2]" />
                    <div className="h-9 w-28 animate-pulse rounded-xl bg-[#EAECE2]" />
                </div>

                <section className="rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6 md:p-8">
                    <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="h-16 w-16 shrink-0 animate-pulse rounded-2xl bg-[#FEF3C7] md:h-20 md:w-20" />
                            <div className="space-y-2.5">
                                <div className="h-7 w-52 animate-pulse rounded-lg bg-[#E2E6EC]" />
                                <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#EAECE2]" />
                                <div className="h-4 w-56 max-w-full animate-pulse rounded bg-[#F5F7FA]" />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <div className="h-9 w-24 animate-pulse rounded-xl bg-[#EAECE2]" />
                            <div className="h-9 w-24 animate-pulse rounded-xl bg-[#EAECE2]" />
                        </div>
                    </div>
                    <div className="mt-6 border-t border-[#eaece2] pt-5">
                        <div className="h-4 w-full animate-pulse rounded bg-[#EAECE2]" />
                        <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#F5F7FA]" />
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="h-24 animate-pulse rounded-2xl border border-[#eaece2] bg-white" />
                    <div className="h-24 animate-pulse rounded-2xl border border-[#eaece2] bg-white" />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="h-44 animate-pulse rounded-2xl border border-[#eaece2] bg-white" />
                    <div className="h-44 animate-pulse rounded-2xl border border-[#eaece2] bg-white" />
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-350 space-y-6 bg-[#FFFFFF] p-4 sm:p-6">
            <div className="h-24 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="h-28 animate-pulse rounded-2xl border border-[#E2E6EC] bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-[#E2E6EC] bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-[#E2E6EC] bg-white" />
            </div>
            <div className="h-64 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]" />
        </div>
    );
}