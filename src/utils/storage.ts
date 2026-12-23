import { ActivityLog, AppState, DailyStudyLog, UserSettings, VocabItem } from '../types';
import { INITIAL_VOCABULARY } from '../data/vocabularyData';
import { getTodayKey } from './sm2';

export const STORAGE_KEY = 'lingo_zero_state_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  dailyGoalMinutes: 30,
  explanationLanguage: 'vi',
  englishLevel: 'A0',
  chineseLevel: 'HSK 3.0 Level 1',
  audioRate: 0.9,
  notificationsEnabled: false,
  reminderTime: '20:00',
  learnerName: 'Bạn học mới',
  reducedMotion: false,
};

export function createInitialState(): AppState {
  return {
    settings: { ...DEFAULT_SETTINGS },
    completedLessonIds: [],
    completedGrammarIds: [],
    vocab: INITIAL_VOCABULARY.map((item) => ({ ...item })),
    quizHistory: [],
    writingEntries: [],
    tutorHistory: [],
    toeicMockHistory: [],
    hskMockHistory: [],
    watchedVideoIds: [],
    videoNotes: {},
    customVideos: [],
    mistakes: [],
    activities: [],
    dailyLogs: [],
    lastStudyDate: null,
    streakDays: 0,
    dailyChallengeCompletedDate: null,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createInitialState();
    const mergedVocab: VocabItem[] = Array.isArray(parsed.vocab) && parsed.vocab.length > 0
      ? parsed.vocab
      : defaults.vocab;

    return {
      ...defaults,
      ...parsed,
      settings: {
        ...defaults.settings,
        ...(parsed.settings || {}),
      },
      vocab: mergedVocab,
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      completedGrammarIds: Array.isArray(parsed.completedGrammarIds) ? parsed.completedGrammarIds : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      writingEntries: Array.isArray(parsed.writingEntries) ? parsed.writingEntries : [],
      tutorHistory: Array.isArray(parsed.tutorHistory) ? parsed.tutorHistory : [],
      toeicMockHistory: Array.isArray(parsed.toeicMockHistory) ? parsed.toeicMockHistory : [],
      hskMockHistory: Array.isArray(parsed.hskMockHistory) ? parsed.hskMockHistory : [],
      watchedVideoIds: Array.isArray(parsed.watchedVideoIds) ? parsed.watchedVideoIds : [],
      videoNotes: parsed.videoNotes && typeof parsed.videoNotes === 'object' ? parsed.videoNotes : {},
      customVideos: Array.isArray(parsed.customVideos) ? parsed.customVideos : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      dailyLogs: Array.isArray(parsed.dailyLogs) ? parsed.dailyLogs : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save LINGO ZERO state to localStorage:', err);
  }
}

export function computeStreakUpdate(
  prevLastDate: string | null,
  prevStreak: number,
  todayKey: string = getTodayKey()
): { lastStudyDate: string; streakDays: number } {
  if (prevLastDate === todayKey) {
    return { lastStudyDate: todayKey, streakDays: Math.max(1, prevStreak) };
  }
  if (!prevLastDate) {
    return { lastStudyDate: todayKey, streakDays: 1 };
  }
  const prev = new Date(`${prevLastDate}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { lastStudyDate: todayKey, streakDays: prevStreak + 1 };
  }
  return { lastStudyDate: todayKey, streakDays: 1 };
}

export function appendActivityAndLog(
  state: AppState,
  entry: Omit<ActivityLog, 'id' | 'date' | 'timestamp'>
): AppState {
  const today = getTodayKey();
  const newActivity: ActivityLog = {
    ...entry,
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: today,
    timestamp: new Date().toISOString(),
  };

  const existingLogIdx = state.dailyLogs.findIndex((l) => l.date === today);
  let nextDailyLogs: DailyStudyLog[];
  if (existingLogIdx >= 0) {
    nextDailyLogs = state.dailyLogs.map((l, idx) => {
      if (idx !== existingLogIdx) return l;
      return {
        ...l,
        minutes: l.minutes + entry.minutesSpent,
        englishMinutes: l.englishMinutes + (entry.language === 'english' ? entry.minutesSpent : 0),
        chineseMinutes: l.chineseMinutes + (entry.language === 'chinese' ? entry.minutesSpent : 0),
      };
    });
  } else {
    nextDailyLogs = [
      ...state.dailyLogs,
      {
        date: today,
        minutes: entry.minutesSpent,
        englishMinutes: entry.language === 'english' ? entry.minutesSpent : 0,
        chineseMinutes: entry.language === 'chinese' ? entry.minutesSpent : 0,
      },
    ];
  }

  const streak = computeStreakUpdate(state.lastStudyDate, state.streakDays, today);

  return {
    ...state,
    activities: [newActivity, ...state.activities].slice(0, 120),
    dailyLogs: nextDailyLogs.slice(-90),
    lastStudyDate: streak.lastStudyDate,
    streakDays: streak.streakDays,
  };
}

export function exportStateAsJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lingo-zero-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
