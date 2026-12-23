export type Language = 'english' | 'chinese';

export type NavSection =
  | 'dashboard'
  | 'flagship'
  | 'english'
  | 'chinese'
  | 'vocabulary'
  | 'grammar'
  | 'quiz'
  | 'speaking'
  | 'writing'
  | 'tutor'
  | 'toeic'
  | 'toeic_vocab_vr'
  | 'hsk'
  | 'videos'
  | 'resources'
  | 'progress'
  | 'settings';

export type EnglishLevel = 'A0' | 'A1' | 'A2' | 'TOEIC Foundation' | 'TOEIC Practice';
export type ChineseStage = 'Stage 1: Pinyin' | 'Stage 2: Characters' | 'Stage 3: Vocabulary' | 'Stage 4: Grammar' | 'Stage 5: Communication';
export type ChineseLevel = 'HSK 3.0 Level 1' | 'HSK 3.0 Level 2' | 'HSK 3.0 Level 3';

export type VocabStatus = 'new' | 'learning' | 'review' | 'mastered';

export type SM2Quality = 'again' | 'hard' | 'good' | 'easy';

export interface VocabItem {
  id: string;
  language: Language;
  word: string; // Word or Simplified Chinese character
  pronunciation: string; // IPA for English, Pinyin for Chinese
  partOfSpeech: string;
  meaningVi: string;
  example: string;
  exampleTranslationVi: string;
  topic: string;
  level: string;
  notes?: string;
  favorite?: boolean;
  isCustom?: boolean;
  // SM-2 Spaced Repetition fields
  status: VocabStatus;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: string; // ISO date string YYYY-MM-DD or full ISO timestamp
  lastReviewedAt?: string;
}

export interface LessonExercise {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'translation';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
  audioText?: string;
}

export interface LessonExample {
  sentence: string;
  pronunciation?: string;
  translationVi: string;
}

export interface LessonVocabRef {
  word: string;
  pronunciation: string;
  meaningVi: string;
}

export interface Lesson {
  id: string;
  language: Language;
  level: string; // EnglishLevel or ChineseStage
  hskTag?: string; // e.g., "HSK 3.0 Level 1"
  topic: string;
  title: string;
  titleVi: string;
  durationMinutes: number;
  objectives: string[];
  explanationVi: string;
  keyPoints: string[];
  vocabulary: LessonVocabRef[];
  examples: LessonExample[];
  exercises: LessonExercise[];
}

export interface GrammarLesson {
  id: string;
  language: Language;
  level: string;
  hskTag?: string;
  topic: string;
  title: string;
  explanationVi: string;
  formula: string;
  whenToUseVi: string;
  positiveExamples: LessonExample[];
  negativeExamples: LessonExample[];
  commonMistakesVi: string[];
  exercises: LessonExercise[];
}

export type QuizType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'matching'
  | 'sentence_order'
  | 'translation'
  | 'listening'
  | 'grammar'
  | 'vocabulary';

export interface QuizQuestion {
  id: string;
  language: Language;
  difficulty: 'beginner' | 'elementary' | 'intermediate';
  type: QuizType;
  topic: string;
  prompt: string;
  options?: string[];
  wordsToOrder?: string[]; // for sentence_order
  matchingPairs?: Array<{ left: string; right: string }>; // for matching
  audioText?: string; // for listening
  correctAnswer: string; // JSON string for matching or exact text/option
  explanationVi: string;
}

export interface QuizResultRecord {
  id: string;
  date: string;
  language: Language;
  difficulty: string;
  quizType: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  wrongTopics: string[];
  wrongQuestionIds: string[];
}

export interface SpeakingExercise {
  id: string;
  language: Language;
  mode:
    | 'listen_repeat'
    | 'pronunciation'
    | 'shadowing'
    | 'daily_conversation'
    | 'roleplay'
    | 'picture_description'
    | 'free_speaking'
    | 'toeic_speaking';
  title: string;
  level: string;
  promptVi: string;
  targetText?: string;
  pronunciation?: string;
  translationVi?: string;
  imageUrl?: string;
  hints: string[];
  dialogueLines?: Array<{ speaker: string; text: string; pronunciation?: string; translationVi: string }>;
}

export interface WritingExercise {
  id: string;
  language: Language;
  mode:
    | 'sentence'
    | 'vi_to_en'
    | 'vi_to_zh'
    | 'paragraph'
    | 'journal'
    | 'email'
    | 'picture_description'
    | 'toeic_writing';
  title: string;
  level: string;
  promptVi: string;
  sourceVi?: string;
  imageUrl?: string;
  guidanceVi: string[];
  modelAnswer: string;
  modelTranslationVi: string;
  minWords: number;
}

export interface WritingFeedbackResult {
  original: string;
  corrected: string;
  explanationVi: string;
  grammarMistakes: string[];
  vocabularySuggestions: string[];
  naturalVersion: string;
  estimatedLevel: string;
}

export interface WritingEntry {
  id: string;
  exerciseId?: string;
  title: string;
  language: Language;
  mode: string;
  content: string;
  wordCount: number;
  updatedAt: string;
  isDraft: boolean;
  aiFeedback?: WritingFeedbackResult;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type ToeicPart = 'part1' | 'part2' | 'part3' | 'part4' | 'part5' | 'part6' | 'part7';

export interface ToeicQuestion {
  id: string;
  part: ToeicPart;
  section: 'listening' | 'reading';
  topic: string;
  imageUrl?: string;
  passageTitle?: string;
  passage?: string;
  audioScript?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0-3
  explanationVi: string;
}

export interface ToeicMockResult {
  id: string;
  date: string;
  listeningCorrect: number;
  readingCorrect: number;
  totalQuestions: number;
  listeningScore: number; // estimated 5-495
  readingScore: number; // estimated 5-495
  totalScore: number; // estimated 10-990
  durationSeconds: number;
  wrongQuestionIds: string[];
}

export type HskExamLevel = 'HSK 1' | 'HSK 2' | 'HSK 3';

export interface HskQuestion {
  id: string;
  level: HskExamLevel;
  section: 'listening' | 'reading' | 'writing';
  partLabelVi: string;
  topic: string;
  audioScriptZh?: string;
  audioScriptPinyin?: string;
  prompt: string;
  promptPinyin?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface HskMockResult {
  id: string;
  date: string;
  level: HskExamLevel;
  listeningCorrect: number;
  listeningTotal: number;
  readingCorrect: number;
  readingTotal: number;
  writingCorrect: number;
  writingTotal: number;
  listeningScore: number; // 0-100
  readingScore: number; // 0-100
  writingScore: number; // 0-100 (used for HSK 3)
  totalScore: number; // HSK 1/2: 0-200, HSK 3: 0-300
  maxScore: number;
  passed: boolean;
  durationSeconds: number;
}

export interface CustomVideoItem {
  id: string;
  title: string;
  language: 'english' | 'chinese' | 'toeic';
  youtubeId: string;
  addedAt: string;
}

export interface MistakeEntry {
  id: string;
  source: 'quiz' | 'toeic' | 'hsk' | 'lesson' | 'grammar';
  language: Language;
  topic: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  explanationVi: string;
  date: string;
  count: number;
  resolved: boolean;
}

export interface ResourceItem {
  id: string;
  name: string;
  language: 'English' | 'Chinese' | 'TOEIC';
  category: string;
  descriptionVi: string;
  url: string;
}

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  language: Language | 'general';
  type: 'lesson' | 'grammar' | 'vocab' | 'quiz' | 'speaking' | 'writing' | 'toeic' | 'hsk' | 'video' | 'tutor';
  title: string;
  minutesSpent: number;
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutes: number;
  englishMinutes: number;
  chineseMinutes: number;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  dailyGoalMinutes: 15 | 30 | 45 | 60;
  explanationLanguage: 'vi' | 'bilingual';
  englishLevel: EnglishLevel;
  chineseLevel: ChineseLevel;
  audioRate: number;
  notificationsEnabled: boolean;
  reminderTime: string;
  learnerName: string;
  reducedMotion?: boolean;
}

export interface AppState {
  settings: UserSettings;
  completedLessonIds: string[];
  completedGrammarIds: string[];
  vocab: VocabItem[];
  quizHistory: QuizResultRecord[];
  writingEntries: WritingEntry[];
  tutorHistory: TutorMessage[];
  toeicMockHistory: ToeicMockResult[];
  hskMockHistory: HskMockResult[];
  watchedVideoIds: string[];
  videoNotes: Record<string, string>;
  customVideos: CustomVideoItem[];
  mistakes: MistakeEntry[];
  activities: ActivityLog[];
  dailyLogs: DailyStudyLog[];
  lastStudyDate: string | null;
  streakDays: number;
  dailyChallengeCompletedDate: string | null;
}
