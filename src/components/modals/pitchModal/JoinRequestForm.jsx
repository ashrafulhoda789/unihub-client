'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { submitJoinRequest } from '@/lib/action/joinRequest';
import { authClient } from '@/lib/auth-client';

export default function JoinRequestForm({ pitchId, isFinalized }) {
    const { data: session } = authClient.useSession();
    const user = session?.user;

    const [isApplying, setIsApplying] = useState(false);
    const [applicantRole, setApplicantRole] = useState('');
    const [applicationMessage, setApplicationMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submittedSuccess, setSubmittedSuccess] = useState(false);

    if (isFinalized) {
        return (
            <div className="bg-[#FFFFFF] p-6 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]">
                    <Lock className="h-5 w-5" />
                </div>
                <h4 className="mb-1 text-sm font-bold text-[#111827]">
                    Team Recruitment Locked
                </h4>
                <p className="text-xs leading-relaxed text-[#4B5563]">
                    This pitch has been finalized by the creator. New join requests are no longer accepted.
                </p>
                <button
                    type="button"
                    disabled
                    className="mt-4 w-full cursor-not-allowed rounded-xl border border-[#E2E6EC] bg-[#F5F7FA] py-2.5 text-xs font-semibold text-[#6B7280]"
                >
                    Application Closed
                </button>
            </div>
        );
    }

    const handleJoinSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            alert('Please log in to submit a join request.');
            return;
        }

        setSubmitting(true);
        try {
            const res = await submitJoinRequest(pitchId, {
                userId: user.id || user._id,
                applicantName: user.name || '',
                applicantEmail: user.email || '',
                role: applicantRole,
                message: applicationMessage,
            });

            if (res?.success) {
                setSubmittedSuccess(true);
            } else {
                alert(res?.error || 'Failed to submit request');
            }
        } catch (err) {
            console.error('Join submit error:', err);
            alert('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-[#FFFFFF] p-6">
            <h3 className="mb-1.5 text-base font-bold text-[#111827]">
                Interested in joining?
            </h3>
            <p className="mb-4 text-xs leading-relaxed text-[#4B5563]">
                Submit a request to the team lead specifying your intended role.
            </p>

            {submittedSuccess ? (
                <div className="rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-[#B45309]" />
                    <h4 className="text-sm font-bold text-[#92400E]">
                        Request Sent!
                    </h4>
                    <p className="mt-1 text-xs text-[#4B5563]">
                        The team lead will review your application shortly.
                    </p>
                </div>
            ) : !isApplying ? (
                <button
                    type="button"
                    onClick={() => setIsApplying(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                >
                    <Send className="h-4 w-4" /> Apply for Team
                </button>
            ) : (
                <form onSubmit={handleJoinSubmit} className="space-y-3">
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#374151]">
                            Your Role / Specialty
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Full Stack Developer, UI/UX Designer"
                            value={applicantRole}
                            onChange={(e) => setApplicantRole(e.target.value)}
                            className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#374151]">
                            Message
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Why do you want to join this team?"
                            value={applicationMessage}
                            onChange={(e) => setApplicationMessage(e.target.value)}
                            className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        />
                    </div>
                    <div className="flex gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setIsApplying(false)}
                            className="w-1/2 rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex w-1/2 items-center justify-center gap-1.5 rounded-lg bg-[#B45309] py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending...
                                </>
                            ) : (
                                'Submit'
                            )}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}