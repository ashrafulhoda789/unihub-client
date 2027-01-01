import { serverFetch } from '../core/server';
import { fetchWithCache, clearSessionCacheByPrefix } from '../clientCache';

const PUBLIC_CURRICULUM_TTL = 5 * 60 * 1000;

export const getResources = async (
    email,
    department = 'CSE',
    semester = 'All',
    search = '',
    page = 1,
    limit = 6
) => {
    const params = new URLSearchParams({
        email,
        department,
        semester,
        q: search,
        page: page.toString(),
        limit: limit.toString(),
    });

    return await serverFetch(`/api/curriculum-resources?${params.toString()}`);
};

export const getPublicCurriculum = async (
    department = 'CSE',
    semester = 'All',
    search = '',
    page = 1,
    limit = 6,
    options = {}
) => {
    clearSessionCacheByPrefix('public:curriculum:');

    const params = new URLSearchParams();

    if (department && department !== 'All') params.append('department', department);
    if (semester && semester !== 'All') params.append('semester', semester);
    if (search && search.trim() !== '') params.append('search', search.trim());

    params.append('page', page);
    params.append('limit', limit);

    const queryString = params.toString();
    const endpoint = `/api/curriculum-resources${queryString ? `?${queryString}` : ''}`;

    const { data } = await fetchWithCache({
        key: `public:curriculum:${queryString}`,
        ttlMs: options.ttlMs ?? PUBLIC_CURRICULUM_TTL,
        staleWhileRevalidate: options.staleWhileRevalidate ?? true,
        persistSession: false,
        onBackgroundUpdate: options.onBackgroundUpdate,
        fetcher: () => serverFetch(endpoint),
    });

    return data;
};

export const getSingleCurriculum = async (id) => {
    return await serverFetch(`/api/curriculum-resources/${id}`);
};