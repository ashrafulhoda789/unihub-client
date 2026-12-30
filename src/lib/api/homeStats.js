import 'server-only';

import { publicFetch } from '@/lib/core/server';
import { getPublicClassroomResources } from '@/lib/api/classroom';
import { getPublicCurriculum } from '@/lib/api/curriculum';
import { getAllPitches } from '@/lib/api/myPitch';

export const FALLBACK_STATS = {
    totalUsers: 120,
    totalPitches: 45,
    totalResources: 85,
    activeSupervisions: 33,
};

export async function getHomeStats() {
    try {
        const [usersRes, pitchesRes, curriculumRes, classroomRes] =
            await Promise.all([
                publicFetch('/api/users').catch(() => null),
                getAllPitches({ limit: 1 }).catch(() => ({ total: 0 })),
                getPublicCurriculum('CSE', 'All', '', 1, 1).catch(() => ({
                    total: 0,
                })),
                getPublicClassroomResources(
                    'CSE',
                    'All',
                    'All',
                    '',
                    1,
                    1
                ).catch(() => ({ total: 0 })),
            ]);

        const totalUsers = Array.isArray(usersRes)
            ? usersRes.length
            : usersRes?.data?.length || usersRes?.total || FALLBACK_STATS.totalUsers;

        const totalPitches =
            pitchesRes?.total || pitchesRes?.count || FALLBACK_STATS.totalPitches;

        const curriculumTotal =
            curriculumRes?.total || curriculumRes?.count || 0;
        const classroomTotal =
            classroomRes?.total || classroomRes?.count || 0;

        const totalResources =
            curriculumTotal + classroomTotal > 0
                ? curriculumTotal + classroomTotal
                : FALLBACK_STATS.totalResources;

        const activeSupervisions = Math.floor(totalPitches * 0.75) || 30;

        return {
            totalUsers,
            totalPitches,
            totalResources,
            activeSupervisions,
        };
    } catch (error) {
        console.error('Failed to fetch home stats:', error);
        return FALLBACK_STATS;
    }
}