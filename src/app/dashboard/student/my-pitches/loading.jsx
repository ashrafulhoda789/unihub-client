export default function Loading() {
    return (
        <div className="mx-auto max-w-8xl space-y-6 bg-[#FFFFFF] p-2">
            <div className="h-28 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]" />
            <div className="h-14 animate-pulse rounded-2xl border border-[#E2E6EC] bg-[#F5F7FA]" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-56 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]"
                    />
                ))}
            </div>
        </div>
    );
}