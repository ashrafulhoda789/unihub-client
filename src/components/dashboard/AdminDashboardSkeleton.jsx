export default function AdminDashboardSkeleton() {
    return (
        <div className="mx-auto max-w-350 space-y-8 bg-[#FFFFFF] text-[#111827]">
            {/* Header Skeleton */}
            <div className="relative overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-6">
                <div className="h-8 w-56 animate-pulse rounded-lg bg-[#E2E6EC]" />
                <div className="mt-2.5 h-4 w-80 max-w-full animate-pulse rounded-md bg-[#F5F7FA]" />
            </div>

            
            {/* Main Table / Panel Skeleton */}
            <section className="relative space-y-4 overflow-hidden rounded-2xl border border-[#eaece2] bg-[#FAF8F5] p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 animate-pulse rounded-lg bg-[#FEF3C7]" />
                        <div className="h-5 w-44 animate-pulse rounded bg-[#E2E6EC]" />
                    </div>
                    <div className="h-8 w-32 animate-pulse rounded-xl bg-[#E2E6EC]" />
                </div>

                {/* Desktop Table Rows */}
                <div className="hidden overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#FFFFFF] md:block">
                    <div className="border-b border-[#E2E6EC] bg-[#F5F7FA] px-4 py-3">
                        <div className="grid grid-cols-5 gap-4">
                            <div className="h-3 w-24 animate-pulse rounded bg-[#E2E6EC]" />
                            <div className="h-3 w-20 animate-pulse rounded bg-[#E2E6EC]" />
                            <div className="h-3 w-20 animate-pulse rounded bg-[#E2E6EC]" />
                            <div className="h-3 w-16 animate-pulse rounded bg-[#E2E6EC]" />
                            <div className="ml-auto h-3 w-16 animate-pulse rounded bg-[#E2E6EC]" />
                        </div>
                    </div>
                    <div className="divide-y divide-[#E2E6EC]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="grid grid-cols-5 items-center gap-4 px-4 py-4"
                            >
                                <div className="h-4 w-40 animate-pulse rounded bg-[#F5F7FA]" />
                                <div className="h-3 w-28 animate-pulse rounded bg-[#F5F7FA]" />
                                <div className="h-3 w-20 animate-pulse rounded bg-[#F5F7FA]" />
                                <div className="h-6 w-20 animate-pulse rounded-full bg-[#FEF3C7]" />
                                <div className="ml-auto h-7 w-16 animate-pulse rounded-lg bg-[#F5F7FA]" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mobile Cards */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="space-y-3 rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-4"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="space-y-2">
                                    <div className="h-3 w-20 animate-pulse rounded bg-[#FEF3C7]" />
                                    <div className="h-4 w-44 animate-pulse rounded bg-[#F5F7FA]" />
                                </div>
                                <div className="h-5 w-16 animate-pulse rounded-full bg-[#FEF3C7]" />
                            </div>
                            <div className="flex items-center justify-between border-t border-[#E2E6EC] pt-2.5">
                                <div className="h-3 w-24 animate-pulse rounded bg-[#F5F7FA]" />
                                <div className="h-7 w-20 animate-pulse rounded-lg bg-[#F5F7FA]" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}