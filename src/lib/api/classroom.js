import { serverFetch } from '../core/server';
import { fetchWithCache, clearSessionCacheByPrefix } from '../clientCache';

const PUBLIC_CLASSROOM_TTL = 5 * 60 * 1000;

export const getClassroomResources = async (
    email,
    department = 'CSE',
    semester = 'All',
    classroomCategory = 'All',
    search = '',
    page = 1,
    limit = 6
) => {
    const params = new URLSearchParams({
        email,
        department,
        semester,
        classroomCategory,
        q: search,
        page: page.toString(),
        limit: limit.toString(),
    });

    return await serverFetch(`/api/classroom-resources?${params.toString()}`);
};

// Public Classroom API (In-memory cache + Stale-While-Revalidate; no sessionStorage PII)
export const getPublicClassroomResources = async (
    department = 'CSE',
    semester = 'All',
    classroomCategory = 'mid', // 'book' | 'mid' | 'final'
    search = '',
    page = 1,
    limit = 6,
    options = {}
) => {
    clearSessionCacheByPrefix('public:classroom:');

    const params = new URLSearchParams();

    if (department && department !== 'All') params.append('department', department);
    if (semester && semester !== 'All') params.append('semester', semester);
    if (classroomCategory && classroomCategory !== 'All') {
        params.append('classroomCategory', classroomCategory);
    }
    if (search && search.trim() !== '') params.append('search', search.trim());

    params.append('page', page);
    params.append('limit', limit);

    const queryString = params.toString();
    const endpoint = `/api/classroom-resources${queryString ? `?${queryString}` : ''}`;

    const { data } = await fetchWithCache({
        key: `public:classroom:${queryString}`,
        ttlMs: options.ttlMs ?? PUBLIC_CLASSROOM_TTL,
        staleWhileRevalidate: options.staleWhileRevalidate ?? true,
        persistSession: false,
        onBackgroundUpdate: options.onBackgroundUpdate,
        fetcher: () => serverFetch(endpoint),
    });

    return data;
};

export const getSingleClassroomResource = async (id) => {
    return await serverFetch(`/api/classroom-resources/${id}`);
};