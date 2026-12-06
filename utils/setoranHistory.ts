export interface SetoranHistoryItem {
  id: string;
  title: string;
  surahNumber?: number;
  ayahNumber?: number;
  score: number;
  badge: 'gold' | 'silver' | 'bronze' | null;
  mode: 'ai' | 'local';
  timestamp: string;
  feedbackPreview: string;
}

const SETORAN_HISTORY_KEY = 'iqro_setoran_history_v1';
const MAX_HISTORY_ITEMS = 10;
export const SETORAN_HISTORY_EVENT = 'iqro-setoran-history-updated';

export function getSetoranHistory(): SetoranHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SETORAN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SetoranHistoryItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.score === 'number'
    );
  } catch {
    return [];
  }
}

export function addSetoranHistoryEntry(entry: Omit<SetoranHistoryItem, 'id' | 'timestamp'>): SetoranHistoryItem[] {
  const existing = getSetoranHistory();
  const nextItem: SetoranHistoryItem = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const updated = [nextItem, ...existing].slice(0, MAX_HISTORY_ITEMS);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SETORAN_HISTORY_KEY, JSON.stringify(updated));
      localStorage.setItem('iqro_last_sync_at', new Date().toISOString());
      window.dispatchEvent(new Event(SETORAN_HISTORY_EVENT));
      window.dispatchEvent(new Event('iqro-sync-updated'));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}
