/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Send, CheckCircle2, XCircle, Clock, Loader2, Lock } from 'lucide-react';
import {
    submitJoinRequest,
} from '@/lib/action/joinRequest';
import { authClient } from '@/lib/auth-client';
import { getJoinRequestStatus } from '@/lib/api/joinRequest';

const DEFAULT_ROLES = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'UI/UX Designer',
    'ML / Research Engineer',
    'QA / Tester',
];

const CUSTOM_ROLE_VALUE = '__custom__';

function normalizeStatus(status) {
    if (!status) return null;
    const upper = String(status).trim().toUpperCase();
    if (upper === 'ACCEPTED' || upper === 'REJECTED' || upper === 'PENDING') {
        return upper;
    }
    return null;
}

export default function JoinRequestForm({
    pitchId,
    isFinalized,
    requiredSkills = [],
    initialStatus = null,
}) {
    const { data: session } = authClient.useSession();
    const user = session?.user;

    const roleOptions = useMemo(() => {
        const cleanedSkills = Array.isArray(requiredSkills)
            ? requiredSkills.map((s) => String(s || '').trim()).filter(Boolean)
            : [];
        return Array.from(new Set([...cleanedSkills, ...DEFAULT_ROLES]));
    }, [requiredSkills]);

    const normalizedInitialStatus = normalizeStatus(initialStatus);

    const [requestStatus, setRequestStatus] = useState(normalizedInitialStatus);
    const [isApplying, setIsApplying] = useState(false);
    const [selectedRole, setSelectedRole] = useState(
        () => roleOptions[0] || CUSTOM_ROLE_VALUE
    );
    const [customRole, setCustomRole] = useState('');
    const [applicationMessage, setApplicationMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (normalizedInitialStatus) {
            setRequestStatus(normalizedInitialStatus);
        }
    }, [normalizedInitialStatus]);

    // Client session ready hole server action-er maddhome getJoinRequestStatus call
    useEffect(() => {
        const userId = user?.id || user?._id;
        if (!userId || !pitchId) return;

        let cancelled = false;
        (async () => {
            try {
                const res = await getJoinRequestStatus(pitchId, userId);
                const latestStatus = normalizeStatus(res?.status);
                if (!cancelled && latestStatus) {
                    setRequestStatus(latestStatus);
                }
            } catch {
                // Keep initialStatus on transient errors
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [user?.id, user?._id, pitchId]);

    const effectiveSelectedRole =
        roleOptions.includes(selectedRole) || selectedRole === CUSTOM_ROLE_VALUE
            ? selectedRole
            : roleOptions[0] || CUSTOM_ROLE_VALUE;

    const finalRole =
        effectiveSelectedRole === CUSTOM_ROLE_VALUE
            ? customRole.trim()
            : effectiveSelectedRole.trim();

    if (requestStatus === 'ACCEPTED') {
        return (
            <div className="bg-[#FFFFFF] p-6">
                <h3 className="mb-1.5 text-base font-bold text-[#111827]">
                    Team Request Status
                </h3>
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-[#15803D]" />
                    <h4 className="text-sm font-bold text-[#166534]">Accepted</h4>
                    <p className="mt-1 text-xs text-[#166534]">
                        Your join request has been accepted. You are part of this team.
                    </p>
                </div>
            </div>
        );
    }

    if (requestStatus === 'REJECTED') {
        return (
            <div className="bg-[#FFFFFF] p-6">
                <h3 className="mb-1.5 text-base font-bold text-[#111827]">
                    Team Request Status
                </h3>
                <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-center">
                    <XCircle className="mx-auto mb-2 h-8 w-8 text-[#B91C1C]" />
                    <h4 className="text-sm font-bold text-[#991B1B]">Rejected</h4>
                    <p className="mt-1 text-xs text-[#991B1B]">
                        Your join request was not approved for this pitch.
                    </p>
                </div>
            </div>
        );
    }

    if (requestStatus === 'PENDING') {
        return (
            <div className="bg-[#FFFFFF] p-6">
                <h3 className="mb-1.5 text-base font-bold text-[#111827]">
                    Team Request Status
                </h3>
                <div className="rounded-xl border border-[#E2E6EC] bg-[#FAF8F5] p-4 text-center">
                    <Clock className="mx-auto mb-2 h-8 w-8 text-[#B45309]" />
                    <h4 className="text-sm font-bold text-[#92400E]">Pending Review</h4>
                    <p className="mt-1 text-xs text-[#4B5563]">
                        You have already applied. The team lead will review your request shortly.
                    </p>
                </div>
            </div>
        );
    }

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

        if (requestStatus) return;

        if (!user) {
            alert('Please log in to submit a join request.');
            return;
        }

        if (!finalRole) {
            alert('Please select or enter your intended role.');
            return;
        }

        setSubmitting(true);
        try {
            const res = await submitJoinRequest(pitchId, {
                userId: user.id || user._id,
                applicantName: user.name || '',
                applicantEmail: user.email || '',
                role: finalRole,
                message: applicationMessage.trim(),
            });

            const returnedStatus = normalizeStatus(res?.status);
            if (res?.success || returnedStatus) {
                setRequestStatus(returnedStatus || 'PENDING');
                setIsApplying(false);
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

            {!isApplying ? (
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
                        <select
                            value={effectiveSelectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs text-[#111827] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                        >
                            {roleOptions.map((role) => (
                                <option key={role} value={role}>
                                    {role}
                                </option>
                            ))}
                            <option value={CUSTOM_ROLE_VALUE}>
                                Other (Type custom role)
                            </option>
                        </select>

                        {effectiveSelectedRole === CUSTOM_ROLE_VALUE && (
                            <input
                                type="text"
                                required
                                placeholder="Write your expected role (e.g. DevOps Engineer)"
                                value={customRole}
                                onChange={(e) => setCustomRole(e.target.value)}
                                className="mt-2 w-full rounded-lg border border-[#D1D5DB] bg-[#F5F7FA] px-3 py-2 text-xs text-[#111827] placeholder-[#6B7280] transition-colors focus:border-[#B45309] focus:bg-[#FFFFFF] focus:outline-none"
                            />
                        )}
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
                            disabled={submitting || !finalRole}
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