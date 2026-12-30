export default function Loading() {
    return (
        <div className="mx-auto max-w-350 space-y-8 bg-[#FFFFFF] p-2">
            <div className="h-24 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="h-28 animate-pulse rounded-2xl border-t-4 border-[#fe7520]/60 bg-[#FFFFFF] shadow-md"
                    />
                ))}
            </div>
            <div className="h-72 animate-pulse rounded-2xl border border-[#eaece2] bg-[#FAF8F5]" />
        </div>
    );
}