export type RecordingSource = 'iqro' | 'setoran' | 'rekam';

export interface OfflineRecordingMeta {
    id: string;
    folder: 'IqroQuran';
    fileName: string;
    level: number;
    pageIndex: number;
    itemId: string;
    arabicText: string;
    latinText: string;
    mimeType: string;
    sizeBytes: number;
    score?: number;
    durationSec?: number;
    createdAt: string;
    source?: RecordingSource;
    title?: string;
    surahNumber?: number;
    surahName?: string;
    ayahNumber?: number;
    driveFileId?: string;
    driveWebViewLink?: string;
    driveSyncedAt?: string;
}

const DB_NAME = 'iqro_offline_recordings_db';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';
const INDEX_KEY = 'iqro_recordings_index_v1';
export const OFFLINE_RECORDINGS_EVENT = 'iqro-recordings-updated';

function openRecordingsDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
    });
}

function readRecordingIndex(): OfflineRecordingMeta[] {
    try {
        const raw = localStorage.getItem(INDEX_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeRecordingIndex(items: OfflineRecordingMeta[]): void {
    try {
        localStorage.setItem(INDEX_KEY, JSON.stringify(items));
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event(OFFLINE_RECORDINGS_EVENT));
        }
    } catch {
        // Ignore storage quota errors
    }
}

export function listOfflineRecordings(level?: number): OfflineRecordingMeta[] {
    const all = readRecordingIndex().sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return typeof level === 'number' ? all.filter((item) => item.level === level) : all;
}

export function sanitizeFileSegment(input: string): string {
    const cleaned = input
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return cleaned.slice(0, 28) || 'recitation';
}

export function buildIqroQuranFileName(params: {
    level: number;
    pageNumber: number;
    latinText?: string;
    mimeType?: string;
    source?: RecordingSource;
    surahNumber?: number;
    ayahNumber?: number;
    title?: string;
}): string {
    const ext = params.mimeType?.includes('mp4')
        ? 'm4a'
        : params.mimeType?.includes('ogg')
          ? 'ogg'
          : params.mimeType?.includes('wav')
            ? 'wav'
            : 'webm';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    if (params.source === 'setoran' && params.surahNumber) {
        const surahSlug = sanitizeFileSegment(params.title || params.latinText || `surah_${params.surahNumber}`);
        const ayahPart = params.ayahNumber ? `_Ayah${params.ayahNumber}` : '';
        return `IqroQuran_Setoran_S${params.surahNumber}${ayahPart}_${surahSlug}_${stamp}.${ext}`;
    }
    if (params.source === 'rekam') {
        const recSlug = sanitizeFileSegment(params.title || params.latinText || 'studio_recitation');
        return `IqroQuran_Studio_${recSlug}_${stamp}.${ext}`;
    }
    const slug = sanitizeFileSegment(params.latinText || 'arabic');
    return `IqroQuran_Vol${params.level}_Page${params.pageNumber}_${slug}_${stamp}.${ext}`;
}

export async function saveRecordingOffline(params: {
    blob: Blob;
    level: number;
    pageIndex: number;
    itemId: string;
    arabicText: string;
    latinText: string;
    score?: number;
    durationSec?: number;
    source?: RecordingSource;
    title?: string;
    surahNumber?: number;
    surahName?: string;
    ayahNumber?: number;
    fileNameOverride?: string;
}): Promise<OfflineRecordingMeta> {
    const id = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fileName =
        params.fileNameOverride ||
        buildIqroQuranFileName({
            level: params.level,
            pageNumber: params.pageIndex + 1,
            latinText: params.latinText,
            mimeType: params.blob.type || 'audio/webm',
            source: params.source,
            surahNumber: params.surahNumber,
            ayahNumber: params.ayahNumber,
            title: params.title,
        });

    const meta: OfflineRecordingMeta = {
        id,
        folder: 'IqroQuran',
        fileName,
        level: params.level,
        pageIndex: params.pageIndex,
        itemId: params.itemId,
        arabicText: params.arabicText,
        latinText: params.latinText,
        mimeType: params.blob.type || 'audio/webm',
        sizeBytes: params.blob.size,
        score: params.score,
        durationSec: params.durationSec,
        createdAt: new Date().toISOString(),
        source: params.source || (params.level > 0 ? 'iqro' : 'rekam'),
        title: params.title,
        surahNumber: params.surahNumber,
        surahName: params.surahName,
        ayahNumber: params.ayahNumber,
    };

    try {
        const db = await openRecordingsDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            store.put({ id, blob: params.blob, meta });
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('Failed to write recording'));
        });
        db.close();
    } catch {
        // Fallback: store data URL only if small enough
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(params.blob);
        });
        if (dataUrl && dataUrl.length < 300_000) {
            try {
                localStorage.setItem(`iqro_rec_blob_${id}`, dataUrl);
            } catch {
                // Ignore fallback overflow
            }
        }
    }

    const updated = [meta, ...readRecordingIndex()].slice(0, 40);
    writeRecordingIndex(updated);
    return meta;
}

export function updateOfflineRecordingDriveMeta(
    id: string,
    driveInfo: {
        driveFileId: string;
        driveWebViewLink?: string;
        driveSyncedAt: string;
    }
): OfflineRecordingMeta | null {
    const items = readRecordingIndex();
    let updatedItem: OfflineRecordingMeta | null = null;
    const next = items.map((item) => {
        if (item.id !== id) return item;
        updatedItem = {
            ...item,
            driveFileId: driveInfo.driveFileId,
            driveWebViewLink: driveInfo.driveWebViewLink || item.driveWebViewLink,
            driveSyncedAt: driveInfo.driveSyncedAt,
        };
        return updatedItem;
    });
    if (updatedItem) {
        writeRecordingIndex(next);
    }
    return updatedItem;
}

export async function getOfflineRecordingBlob(id: string): Promise<Blob | null> {
    try {
        const db = await openRecordingsDb();
        const record = await new Promise<{ id: string; blob: Blob } | undefined>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const req = store.get(id);
            req.onsuccess = () => resolve(req.result as { id: string; blob: Blob } | undefined);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (record?.blob) return record.blob;
    } catch {
        // Try localStorage fallback
    }

    try {
        const dataUrl = localStorage.getItem(`iqro_rec_blob_${id}`);
        if (!dataUrl) return null;
        const res = await fetch(dataUrl);
        return await res.blob();
    } catch {
        return null;
    }
}

export async function deleteOfflineRecording(id: string): Promise<void> {
    try {
        const db = await openRecordingsDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            store.delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch {
        // Ignore IndexedDB delete error
    }

    try {
        localStorage.removeItem(`iqro_rec_blob_${id}`);
    } catch {
        // Ignore storage error
    }

    const remaining = readRecordingIndex().filter((item) => item.id !== id);
    writeRecordingIndex(remaining);
}

export async function downloadRecordingToDevice(
    blob: Blob,
    fileName: string
): Promise<{ ok: boolean; cancelled?: boolean; fileName: string }> {
    const picker = (
        window as unknown as {
            showSaveFilePicker?: (opts: {
                suggestedName: string;
                startIn?: string;
                types?: Array<{ description: string; accept: Record<string, string[]> }>;
            }) => Promise<{
                createWritable: () => Promise<{
                    write: (data: Blob) => Promise<void>;
                    close: () => Promise<void>;
                }>;
            }>;
        }
    ).showSaveFilePicker;

    if (typeof picker === 'function') {
        try {
            const handle = await picker({
                suggestedName: fileName,
                startIn: 'music',
                types: [
                    {
                        description: 'IqroQuran Audio Recording',
                        accept: {
                            'audio/webm': ['.webm'],
                            'audio/mp4': ['.m4a'],
                            'audio/ogg': ['.ogg'],
                            'audio/wav': ['.wav'],
                        },
                    },
                ],
            });
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();
            return { ok: true, fileName };
        } catch (err: any) {
            if (err?.name === 'AbortError') {
                return { ok: false, cancelled: true, fileName };
            }
            // Fall through to anchor download in sandboxed/iframe contexts
        }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { ok: true, fileName };
}
