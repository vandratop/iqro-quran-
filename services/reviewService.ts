import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

export interface AppReviewPayload {
  reviewerName: string;
  devices: string[];
  otherDevice?: string;
  osList: string[];
  otherOs?: string;
  browsers: string[];
  otherBrowser?: string;
  designRatings: string[];
  materialRatings: string[];
  surveyTopics: string[];
  otherSurveyTopic?: string;
  starRating: number;
  feedback?: string;
}

export interface ReviewStats {
  kind: 'reviewStats';
  totalStars: number;
  reviewCount: number;
  averageRating: number;
  updatedAt?: string;
}

export const REVIEW_STATS_CACHE_KEY = 'iqro_review_stats_cache_v1';
export const REVIEW_STATS_UPDATED_EVENT = 'iqro-review-stats-updated';

function sanitizeStr(value: unknown, maxLen: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

function sanitizeStrList(list: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxItemLen);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

function clampStarRating(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 5;
  return Math.max(1, Math.min(5, Math.round(num)));
}

export function getCachedReviewStats(): ReviewStats | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(REVIEW_STATS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReviewStats>;
    if (
      parsed &&
      parsed.kind === 'reviewStats' &&
      typeof parsed.reviewCount === 'number' &&
      parsed.reviewCount >= 1 &&
      typeof parsed.totalStars === 'number' &&
      parsed.totalStars >= 1 &&
      typeof parsed.averageRating === 'number'
    ) {
      return {
        kind: 'reviewStats',
        totalStars: Math.round(parsed.totalStars),
        reviewCount: Math.round(parsed.reviewCount),
        averageRating: Math.max(1, Math.min(5, Math.round(parsed.averageRating * 10) / 10)),
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
      };
    }
  } catch {
    // Ignore invalid cache
  }
  return null;
}

function saveAndEmitReviewStats(stats: ReviewStats): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REVIEW_STATS_CACHE_KEY, JSON.stringify(stats));
    window.dispatchEvent(new CustomEvent(REVIEW_STATS_UPDATED_EVENT, { detail: stats }));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchReviewStats(): Promise<ReviewStats | null> {
  try {
    const statsRef = doc(db, 'appMeta', 'reviewStats');
    const snap = await getDoc(statsRef);
    if (!snap.exists()) {
      return getCachedReviewStats();
    }
    const data = snap.data();
    const reviewCount = Number(data?.reviewCount);
    const totalStars = Number(data?.totalStars);
    if (
      data?.kind === 'reviewStats' &&
      Number.isFinite(reviewCount) &&
      reviewCount >= 1 &&
      Number.isFinite(totalStars) &&
      totalStars >= 1
    ) {
      const averageRating = Math.max(
        1,
        Math.min(5, Math.round((totalStars / reviewCount) * 10) / 10)
      );
      const stats: ReviewStats = {
        kind: 'reviewStats',
        totalStars: Math.round(totalStars),
        reviewCount: Math.round(reviewCount),
        averageRating,
        updatedAt: new Date().toISOString(),
      };
      saveAndEmitReviewStats(stats);
      return stats;
    }
  } catch {
    // Offline or not created yet — fall back cleanly to local cached stats
  }
  return getCachedReviewStats();
}

export async function submitAppReview(
  rawPayload: AppReviewPayload
): Promise<{ syncedToCloud: boolean; stats: ReviewStats }> {
  const starRating = clampStarRating(rawPayload.starRating);
  const reviewerName = sanitizeStr(rawPayload.reviewerName, 120) || 'IQRO User';

  const cleanReview = {
    reviewerName,
    devices: sanitizeStrList(rawPayload.devices, 10, 40),
    otherDevice: sanitizeStr(rawPayload.otherDevice, 120),
    osList: sanitizeStrList(rawPayload.osList, 10, 40),
    otherOs: sanitizeStr(rawPayload.otherOs, 120),
    browsers: sanitizeStrList(rawPayload.browsers, 10, 40),
    otherBrowser: sanitizeStr(rawPayload.otherBrowser, 120),
    designRatings: sanitizeStrList(rawPayload.designRatings, 10, 40),
    materialRatings: sanitizeStrList(rawPayload.materialRatings, 10, 40),
    surveyTopics: sanitizeStrList(rawPayload.surveyTopics, 10, 80),
    otherSurveyTopic: sanitizeStr(rawPayload.otherSurveyTopic, 200),
    starRating,
    feedback: sanitizeStr(rawPayload.feedback, 2000),
  };

  const randSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 10);
  const reviewId = `rev_${Date.now()}_${randSuffix}`;

  const statsRef = doc(db, 'appMeta', 'reviewStats');
  const reviewRef = doc(db, 'reviews', reviewId);

  let existingStats: ReviewStats | null = getCachedReviewStats();
  let remoteExists = false;

  try {
    const snap = await getDoc(statsRef);
    if (snap.exists()) {
      const data = snap.data();
      if (
        data?.kind === 'reviewStats' &&
        typeof data?.reviewCount === 'number' &&
        typeof data?.totalStars === 'number' &&
        data.reviewCount >= 1 &&
        data.totalStars >= 1
      ) {
        remoteExists = true;
        existingStats = {
          kind: 'reviewStats',
          totalStars: Math.round(data.totalStars),
          reviewCount: Math.round(data.reviewCount),
          averageRating: Number(data.averageRating) || 5,
        };
      }
    }
  } catch {
    // Offline or first write check failed; will attempt batch create/update or fallback
  }

  const nextTotalStars = (existingStats?.totalStars ?? 0) + starRating;
  const nextReviewCount = (existingStats?.reviewCount ?? 0) + 1;
  const nextAverage = Math.max(
    1,
    Math.min(5, Math.round((nextTotalStars / nextReviewCount) * 10) / 10)
  );

  const nextStats: ReviewStats = {
    kind: 'reviewStats',
    totalStars: nextTotalStars,
    reviewCount: nextReviewCount,
    averageRating: nextAverage,
    updatedAt: new Date().toISOString(),
  };

  try {
    const batch = writeBatch(db);
    if (remoteExists && existingStats) {
      batch.update(statsRef, {
        totalStars: nextStats.totalStars,
        reviewCount: nextStats.reviewCount,
        averageRating: nextStats.averageRating,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statsRef, {
        kind: 'reviewStats',
        totalStars: starRating,
        reviewCount: 1,
        averageRating: starRating,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(reviewRef, {
      ...cleanReview,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    saveAndEmitReviewStats(nextStats);
    return { syncedToCloud: true, stats: nextStats };
  } catch (err) {
    console.warn('Could not sync review to Firestore; cached locally:', err);
    saveAndEmitReviewStats(nextStats);
    return { syncedToCloud: false, stats: nextStats };
  }
}
