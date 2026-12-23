import { SM2Quality, VocabItem, VocabStatus } from '../types';

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Spaced repetition calculation inspired by the SM-2 algorithm.
 * Returns updated interval, ease factor, repetitions, status, and next review date.
 */
export function calculateNextSM2(item: VocabItem, quality: SM2Quality): Partial<VocabItem> {
  const now = new Date();
  let easeFactor = item.easeFactor || 2.5;
  let repetitions = item.repetitions || 0;
  let intervalDays = item.intervalDays || 0;
  let status: VocabStatus = item.status || 'new';
  let nextDate: Date;

  if (quality === 'again') {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    status = 'learning';
    // Due again today (10 minutes from now)
    nextDate = new Date(now.getTime() + 10 * 60 * 1000);
  } else if (quality === 'hard') {
    repetitions = Math.max(1, repetitions);
    intervalDays = intervalDays === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    status = intervalDays >= 14 ? 'mastered' : 'review';
    nextDate = addDays(now, intervalDays);
  } else if (quality === 'good') {
    repetitions += 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    status = intervalDays >= 14 || repetitions >= 4 ? 'mastered' : 'review';
    nextDate = addDays(now, intervalDays);
  } else {
    // easy
    repetitions += 1;
    if (repetitions === 1) {
      intervalDays = 4;
    } else if (repetitions === 2) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
    status = intervalDays >= 10 || repetitions >= 3 ? 'mastered' : 'review';
    nextDate = addDays(now, intervalDays);
  }

  return {
    easeFactor,
    repetitions,
    intervalDays,
    status,
    nextReviewDate: nextDate.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function isVocabDue(item: VocabItem, now: Date = new Date()): boolean {
  if (item.status === 'new') return true;
  const due = new Date(item.nextReviewDate);
  if (Number.isNaN(due.getTime())) return true;
  return due.getTime() <= now.getTime();
}

export function previewNextIntervalLabel(item: VocabItem, quality: SM2Quality): string {
  const result = calculateNextSM2(item, quality);
  if (quality === 'again') return '10 phút';
  const days = result.intervalDays ?? 1;
  if (days === 1) return '1 ngày';
  if (days >= 30) {
    const months = Math.round(days / 30);
    return `${months} tháng`;
  }
  return `${days} ngày`;
}
