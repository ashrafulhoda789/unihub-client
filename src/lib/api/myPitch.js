import { serverFetch } from '../core/server';
import { fetchWithCache, clearSessionCacheByPrefix } from '../clientCache';

const PUBLIC_PITCHES_TTL = 5 * 60 * 1000;

export const getAllPitches = async (
    {
        category = 'All',
        search = '',
        status = '',
        page = 1,
        limit = 6,
    } = {},
    options = {}
) => {
    clearSessionCacheByPrefix('public:pitches:');

    const queryParams = new URLSearchParams();

    if (category && category !== 'All') queryParams.append('category', category);
    if (search && search.trim() !== '') queryParams.append('search', search.trim());
    if (status) queryParams.append('status', status);

    queryParams.append('page', page);
    queryParams.append('limit', limit);

    const queryString = queryParams.toString();
    const endpoint = `/api/pitches${queryString ? `?${queryString}` : ''}`;

    const { data } = await fetchWithCache({
        key: `public:pitches:${queryString}`,
        ttlMs: options.ttlMs ?? PUBLIC_PITCHES_TTL,
        staleWhileRevalidate: options.staleWhileRevalidate ?? true,
        persistSession: false,
        onBackgroundUpdate: options.onBackgroundUpdate,
        fetcher: () => serverFetch(endpoint),
    });

    return data;
};

export const getPitchForSpecificUser = async (userId) => {
    return await serverFetch(`/api/pitches/user/${userId}`, {
        cache: 'no-store',
    });
};

export const getPitchById = async (pitchId) => {
    return await serverFetch(`/api/pitches/${pitchId}`, {
        cache: 'no-store',
    });
};