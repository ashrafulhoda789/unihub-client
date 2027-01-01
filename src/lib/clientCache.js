const memoryCache = new Map();
const inflightRequests = new Map();

const SENSITIVE_KEYS = new Set([
    'uploadedBy',
    'email',
    'userEmail',
    'authorEmail',
    'password',
]);

function stripSensitiveFields(value) {
    if (Array.isArray(value)) {
        return value.map(stripSensitiveFields);
    }
    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([key]) => !SENSITIVE_KEYS.has(key))
                .map(([key, val]) => [key, stripSensitiveFields(val)])
        );
    }
    return value;
}

function readSession(key) {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function writeSession(key, entry) {
    if (typeof window === 'undefined') return;
    try {
        const safeEntry = {
            ...entry,
            data: stripSensitiveFields(entry.data),
        };
        window.sessionStorage.setItem(key, JSON.stringify(safeEntry));
    } catch {
        // Ignore storage quota or privacy-mode failures
    }
}

export function clearSessionCacheByPrefix(prefix) {
    if (typeof window === 'undefined') return;
    try {
        for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
            const key = window.sessionStorage.key(i);
            if (key && key.startsWith(prefix)) {
                window.sessionStorage.removeItem(key);
            }
        }
    } catch {
        // Ignore storage errors
    }
}

export async function fetchWithCache({
    key,
    fetcher,
    ttlMs = 5 * 60 * 1000,
    staleWhileRevalidate = true,
    persistSession = false,
    onBackgroundUpdate,
}) {
    const now = Date.now();
    const entry =
        memoryCache.get(key) || (persistSession ? readSession(key) : null);

    if (entry) {
        const isFresh = now - entry.timestamp < ttlMs;
        if (isFresh) {
            return { data: entry.data, fromCache: true, isStale: false };
        }

        if (staleWhileRevalidate) {
            if (!inflightRequests.has(key)) {
                const bgPromise = Promise.resolve()
                    .then(fetcher)
                    .then((freshData) => {
                        const nextEntry = {
                            data: freshData,
                            timestamp: Date.now(),
                        };
                        memoryCache.set(key, nextEntry);
                        if (persistSession) writeSession(key, nextEntry);
                        onBackgroundUpdate?.(freshData);
                        return freshData;
                    })
                    .catch(() => null)
                    .finally(() => {
                        inflightRequests.delete(key);
                    });
                inflightRequests.set(key, bgPromise);
            }
            return { data: entry.data, fromCache: true, isStale: true };
        }
    }

    if (inflightRequests.has(key)) {
        const data = await inflightRequests.get(key);
        return { data, fromCache: true, isStale: false };
    }

    const reqPromise = Promise.resolve()
        .then(fetcher)
        .then((freshData) => {
            const nextEntry = { data: freshData, timestamp: Date.now() };
            memoryCache.set(key, nextEntry);
            if (persistSession) writeSession(key, nextEntry);
            return freshData;
        })
        .finally(() => {
            inflightRequests.delete(key);
        });

    inflightRequests.set(key, reqPromise);
    const data = await reqPromise;
    return { data, fromCache: false, isStale: false };
}

export function invalidateCacheByPrefix(prefix) {
    for (const k of memoryCache.keys()) {
        if (k.startsWith(prefix)) memoryCache.delete(k);
    }
    clearSessionCacheByPrefix(prefix);
}