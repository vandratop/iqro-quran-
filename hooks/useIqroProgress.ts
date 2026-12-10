import { useState, useEffect, useCallback } from 'react';
import { triggerHaptic } from '../utils/haptics';
import { clearAllIqroScores } from '../utils/iqroScores';

const PROGRESS_KEY = 'iqro_progress';
const COMPLETED_PAGES_KEY = 'iqro_completed_pages_v1';
const LAST_PAGE_KEY = 'iqro_last_page_v1';
const OFFLINE_CACHE_NAME = 'iqro-offline-pages-v1';
const OFFLINE_CACHE_URL = '/iqro-offline-state.json';

function readJsonStorage<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

async function syncOfflineCacheSnapshot(snapshot: {
    progress: Record<string, boolean>;
    completedPages: Record<string, boolean>;
    lastPages: Record<number, number>;
    updatedAt: string;
}) {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    try {
        const cache = await window.caches.open(OFFLINE_CACHE_NAME);
        const response = new Response(JSON.stringify(snapshot), {
            headers: { 'Content-Type': 'application/json' },
        });
        await cache.put(OFFLINE_CACHE_URL, response);
    } catch {
        // Ignore Cache API errors in restricted environments
    }
}

export const useIqroProgress = () => {
    const [progress, setProgress] = useState<Record<string, boolean>>(() =>
        readJsonStorage<Record<string, boolean>>(PROGRESS_KEY, {})
    );
    const [completedPages, setCompletedPages] = useState<Record<string, boolean>>(() =>
        readJsonStorage<Record<string, boolean>>(COMPLETED_PAGES_KEY, {})
    );
    const [lastPages, setLastPages] = useState<Record<number, number>>(() =>
        readJsonStorage<Record<number, number>>(LAST_PAGE_KEY, {})
    );

    useEffect(() => {
        try {
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
        } catch {
            // Ignore storage errors
        }
    }, [progress]);

    useEffect(() => {
        try {
            localStorage.setItem(COMPLETED_PAGES_KEY, JSON.stringify(completedPages));
        } catch {
            // Ignore storage errors
        }
    }, [completedPages]);

    useEffect(() => {
        try {
            localStorage.setItem(LAST_PAGE_KEY, JSON.stringify(lastPages));
        } catch {
            // Ignore storage errors
        }
    }, [lastPages]);

    // Sync across component instances when progress/reset changes
    useEffect(() => {
        const handleSync = () => {
            const nextProgress = readJsonStorage<Record<string, boolean>>(PROGRESS_KEY, {});
            const nextCompleted = readJsonStorage<Record<string, boolean>>(COMPLETED_PAGES_KEY, {});
            const nextLastPages = readJsonStorage<Record<number, number>>(LAST_PAGE_KEY, {});

            setProgress(prev => (JSON.stringify(prev) === JSON.stringify(nextProgress) ? prev : nextProgress));
            setCompletedPages(prev => (JSON.stringify(prev) === JSON.stringify(nextCompleted) ? prev : nextCompleted));
            setLastPages(prev => (JSON.stringify(prev) === JSON.stringify(nextLastPages) ? prev : nextLastPages));
        };
        window.addEventListener('iqro-sync-updated', handleSync);
        return () => window.removeEventListener('iqro-sync-updated', handleSync);
    }, []);

    const notifyLocalSync = useCallback(() => {
        try {
            localStorage.setItem('iqro_last_sync_at', new Date().toISOString());
            queueMicrotask(() => {
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('iqro-sync-updated'));
                }
            });
        } catch {
            // Ignore storage errors
        }
    }, []);

    const markAsCompleted = useCallback((id: string) => {
        const current = readJsonStorage<Record<string, boolean>>(PROGRESS_KEY, {});
        if (current[id]) return;
        const updated = { ...current, [id]: true };
        try {
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
        } catch {
            // Ignore storage errors
        }
        setProgress(updated);
        notifyLocalSync();
        triggerHaptic('success');
    }, [notifyLocalSync]);

    const saveCompletedPageOffline = useCallback((level: number, pageIndex: number, _totalItems?: number) => {
        const pageKey = `${level}-${pageIndex}`;
        const currentPages = readJsonStorage<Record<string, boolean>>(COMPLETED_PAGES_KEY, {});
        if (currentPages[pageKey]) return;
        const updatedPages = { ...currentPages, [pageKey]: true };
        try {
            localStorage.setItem(COMPLETED_PAGES_KEY, JSON.stringify(updatedPages));
        } catch {
            // Ignore storage errors
        }
        const latestProgress = readJsonStorage<Record<string, boolean>>(PROGRESS_KEY, {});
        const latestLastPages = readJsonStorage<Record<number, number>>(LAST_PAGE_KEY, {});
        void syncOfflineCacheSnapshot({
            progress: latestProgress,
            completedPages: updatedPages,
            lastPages: latestLastPages,
            updatedAt: new Date().toISOString(),
        });
        setCompletedPages(updatedPages);
        notifyLocalSync();
    }, [notifyLocalSync]);

    const isPageCompletedOffline = useCallback((level: number, pageIndex: number): boolean => {
        return Boolean(completedPages[`${level}-${pageIndex}`]);
    }, [completedPages]);

    const getLastPageForLevel = useCallback((level: number): number => {
        const stored = readJsonStorage<Record<number, number>>(LAST_PAGE_KEY, {});
        const val = stored[level];
        return typeof val === 'number' && val >= 0 ? val : 0;
    }, []);

    const setLastPageForLevel = useCallback((level: number, pageIndex: number) => {
        const safeIndex = Math.max(0, pageIndex);
        const current = readJsonStorage<Record<number, number>>(LAST_PAGE_KEY, {});
        if (current[level] === safeIndex) return;
        const updated = { ...current, [level]: safeIndex };
        try {
            localStorage.setItem(LAST_PAGE_KEY, JSON.stringify(updated));
        } catch {
            // Ignore storage errors
        }
        setLastPages(updated);
    }, []);

    const resetProgress = useCallback(() => {
        setProgress({});
        setCompletedPages({});
        setLastPages({});
        try {
            localStorage.removeItem(PROGRESS_KEY);
            localStorage.removeItem(COMPLETED_PAGES_KEY);
            localStorage.removeItem(LAST_PAGE_KEY);
            clearAllIqroScores();
            if (typeof window !== 'undefined' && 'caches' in window) {
                void window.caches.delete(OFFLINE_CACHE_NAME).catch(() => undefined);
            }
        } catch {
            // Ignore storage errors
        }
        notifyLocalSync();
    }, [notifyLocalSync]);

    const calculateLevelCompletion = useCallback((level: number, sections: any[]) => {
        if (!sections) return { percentage: 0, completedItems: 0, totalItems: 0 };

        const totalItemsInLevel = sections.reduce((acc, section) => acc + section.items.length, 0);
        if (totalItemsInLevel === 0) return { percentage: 0, completedItems: 0, totalItems: 0 };

        let completedItems = 0;
        sections.forEach((section, sectionIndex) => {
            section.items.forEach((_: any, itemIndex: number) => {
                const id = `${level}-${sectionIndex}-${itemIndex}`;
                if (progress[id]) {
                    completedItems++;
                }
            });
        });

        return {
            percentage: (completedItems / totalItemsInLevel) * 100,
            completedItems,
            totalItems: totalItemsInLevel
        };
    }, [progress]);

    return {
        progress,
        completedPages,
        markAsCompleted,
        resetProgress,
        calculateLevelCompletion,
        saveCompletedPageOffline,
        isPageCompletedOffline,
        getLastPageForLevel,
        setLastPageForLevel,
    };
};