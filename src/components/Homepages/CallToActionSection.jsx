import Link from "next/link";
import { Sparkles, ArrowRight, Rocket, ShieldCheck } from "lucide-react";

export default function CallToActionSection() {
    return (
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-section)] py-20 lg:py-24 text-[var(--text-primary)]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center justify-between gap-8 rounded-2xl border border-[var(--border-strong)] bg-[#FAF8F5] p-8 text-center sm:p-12 lg:p-14 md:flex-row md:text-left">
                    {/* Left Content */}
                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--badge-highlight-bg)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--badge-highlight-text)]">
                            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                            <span>Start Your Journey</span>
                        </div>

                        <h2 className="mb-3.5 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl leading-tight">
                            Ready to transform your academic project journey?
                        </h2>

                        <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                            Join UniHub today to pitch innovative ideas, collaborate seamlessly with peers, and access verified curriculum resources all in one place.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[var(--text-secondary)] md:justify-start">
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-root)] px-3 py-1.5">
                                <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
                                Verified Academic Access
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-root)] px-3 py-1.5">
                                <Rocket className="h-4 w-4 text-[var(--accent-primary)]" />
                                Instant Proposal Workflow
                            </span>
                        </div>
                    </div>

                    {/* Right Buttons */}
                    <div className="flex w-full shrink-0 flex-col gap-3 sm:flex-row md:w-auto md:flex-col">
                        <Link
                            href="/auth/register"
                            className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-7 py-3.5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-primary-hover)]"
                        >
                            <span>Get Started</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>

                        <Link
                            href="/sandbox"
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-root)] px-7 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-section-alt)]"
                        >
                            <span>Explore Sandbox</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}