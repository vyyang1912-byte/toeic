import { useCallback, useEffect, useState } from 'react';
import {
  AppState,
  CustomVideoItem,
  GrammarLesson,
  HskMockResult,
  Language,
  Lesson,
  MistakeEntry,
  NavSection,
  QuizResultRecord,
  SM2Quality,
  ToeicMockResult,
  TutorMessage,
  UserSettings,
  VocabItem,
  WritingEntry,
} from './types';
import { appendActivityAndLog, createInitialState, loadAppState, saveAppState } from './utils/storage';
import { calculateNextSM2, getTodayKey } from './utils/sm2';
import { Layout } from './components/Layout';
import { Toast, ToastMessage } from './components/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { CourseLessonsPage } from './pages/CourseLessonsPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { GrammarPage } from './pages/GrammarPage';
import { DailyQuizPage } from './pages/DailyQuizPage';
import { SpeakingRoomPage } from './pages/SpeakingRoomPage';
import { WritingRoomPage } from './pages/WritingRoomPage';
import { AiTutorPage } from './pages/AiTutorPage';
import { ToeicMasterPage } from './pages/ToeicMasterPage';
import { ToeicVocabLabPage } from './pages/ToeicVocabLabPage';
import { HskExamPage } from './pages/HskExamPage';
import { VideoLibraryPage } from './pages/VideoLibraryPage';
import { ToeicLabWord } from './data/toeicVocabLabData';
import { ResourcesPage } from './pages/ResourcesPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { FlagshipLessonPage } from './pages/FlagshipLessonPage';
import { PlacementModal } from './components/PlacementModal';

function mergeMistakes(
  existing: MistakeEntry[],
  incoming: Array<{
    source: 'quiz' | 'toeic' | 'hsk' | 'lesson' | 'grammar';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }>
): MistakeEntry[] {
  const next = [...existing];
  const today = new Date().toISOString();
  for (const m of incoming) {
    const idx = next.findIndex((item) => item.question === m.question && item.source === m.source);
    if (idx >= 0) {
      next[idx] = {
        ...next[idx],
        userAnswer: m.userAnswer,
        count: next[idx].count + 1,
        date: today,
        resolved: false,
      };
    } else {
      next.unshift({
        ...m,
        id: `mst_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date: today,
        count: 1,
        resolved: false,
      });
    }
  }
  return next.slice(0, 150);
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [flagshipCode, setFlagshipCode] = useState<'E05' | 'Z05'>('E05');
  const [placementOpen, setPlacementOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [aiReason, setAiReason] = useState<string | null>(null);

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setToast({ id: `t_${Date.now()}`, type, text });
  }, []);

  // Persist to localStorage automatically
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Sync Tailwind dark mode class & reduced motion attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.reduceMotion = state.settings.reducedMotion ? 'true' : 'false';
  }, [state.settings.theme, state.settings.reducedMotion]);

  // Check optional server-side Gemini availability
  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Status check failed'))))
      .then((data: { available?: boolean; reason?: string | null }) => {
        if (!active) return;
        setAiAvailable(Boolean(data.available));
        setAiReason(data.reason ?? null);
      })
      .catch(() => {
        if (!active) return;
        setAiAvailable(false);
        setAiReason('Không thể kết nối endpoint kiểm tra AI. Các tính năng học cơ bản vẫn hoạt động bình thường.');
      });
    return () => {
      active = false;
    };
  }, []);

  const todayKey = getTodayKey();
  const todayMinutes = state.dailyLogs.find((l) => l.date === todayKey)?.minutes ?? 0;
  const savedWordTexts = new Set(
    state.vocab.flatMap((v) => {
      const lower = v.word.toLowerCase();
      const base = lower.split(' (')[0].trim();
      return base !== lower ? [lower, base] : [lower];
    })
  );

  const updateSettings = (partial: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    setState((prev) => {
      const already = prev.completedLessonIds.includes(lesson.id);
      if (already) {
        return {
          ...prev,
          completedLessonIds: prev.completedLessonIds.filter((id) => id !== lesson.id),
        };
      }
      const nextBase: AppState = {
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lesson.id],
      };
      return appendActivityAndLog(nextBase, {
        language: lesson.language,
        type: 'lesson',
        title: `Hoàn thành: ${lesson.titleVi}`,
        minutesSpent: lesson.durationMinutes,
      });
    });
    notify('success', state.completedLessonIds.includes(lesson.id) ? 'Đã bỏ đánh dấu hoàn thành.' : `Đã hoàn thành bài học (+${lesson.durationMinutes} phút).`);
  };

  const handleCompleteGrammar = (lesson: GrammarLesson) => {
    setState((prev) => {
      const already = prev.completedGrammarIds.includes(lesson.id);
      if (already) {
        return {
          ...prev,
          completedGrammarIds: prev.completedGrammarIds.filter((id) => id !== lesson.id),
        };
      }
      const nextBase: AppState = {
        ...prev,
        completedGrammarIds: [...prev.completedGrammarIds, lesson.id],
      };
      return appendActivityAndLog(nextBase, {
        language: lesson.language,
        type: 'grammar',
        title: `Ngữ pháp: ${lesson.title}`,
        minutesSpent: 10,
      });
    });
    notify('success', 'Đã cập nhật tiến độ ngữ pháp.');
  };

  const handleAddVocab = (
    item: Omit<VocabItem, 'id' | 'status' | 'repetitions' | 'intervalDays' | 'easeFactor' | 'nextReviewDate'>
  ) => {
    const newItem: VocabItem = {
      ...item,
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewDate: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      vocab: [newItem, ...prev.vocab],
    }));
  };

  const handleSaveToeicLabWord = (w: ToeicLabWord) => {
    const formatted = w.zh ? `${w.word} (${w.zh})` : w.word;
    const exists = state.vocab.some(
      (v) =>
        v.word.toLowerCase() === w.word.toLowerCase() ||
        v.word.toLowerCase() === formatted.toLowerCase()
    );
    if (exists) {
      notify('info', `"${formatted}" đã có trong kho từ vựng SM-2 của bạn.`);
      return;
    }
    const newItem: VocabItem = {
      id: `vr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      language: 'english',
      word: w.zh ? `${w.word} (${w.zh})` : w.word,
      pronunciation: w.pinyin ? `${w.ipa} · ${w.pinyin}` : w.ipa,
      partOfSpeech: w.partOfSpeech,
      meaningVi: w.meaningVi,
      example: w.example,
      exampleTranslationVi: w.exampleVi,
      topic: w.topic,
      level: w.zh ? 'Song ngữ EN·ZH' : 'TOEIC Foundation',
      notes: `${w.memoryHookVi} ${w.partTipVi}`,
      isCustom: true,
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewDate: new Date().toISOString(),
    };
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          vocab: [newItem, ...prev.vocab],
        },
        {
          language: w.zh ? 'chinese' : 'english',
          type: 'vocab',
          title: `Lưu từ VR: ${newItem.word}`,
          minutesSpent: 1,
        }
      )
    );
    notify('success', `Đã lưu "${newItem.word}" vào kho ôn tập SM-2.`);
  };

  const handleSaveToeicLabWordsBatch = (words: ToeicLabWord[]) => {
    const existingLower = new Set(
      state.vocab.filter((v) => v.language === 'english').map((v) => v.word.toLowerCase())
    );
    const freshItems: VocabItem[] = [];
    for (const w of words) {
      const key = w.word.toLowerCase();
      if (existingLower.has(key)) continue;
      existingLower.add(key);
      freshItems.push({
        id: `vr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        language: 'english',
        word: w.word,
        pronunciation: w.ipa,
        partOfSpeech: w.partOfSpeech,
        meaningVi: w.meaningVi,
        example: w.example,
        exampleTranslationVi: w.exampleVi,
        topic: w.topic,
        level: 'TOEIC Foundation',
        notes: `${w.memoryHookVi} ${w.partTipVi}`,
        isCustom: true,
        status: 'new',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        nextReviewDate: new Date().toISOString(),
      });
    }
    if (freshItems.length === 0) {
      notify('info', 'Tất cả từ trong danh sách này đã có trong kho SM-2.');
      return;
    }
    setState((prev) => {
      const prevExisting = new Set(
        prev.vocab.filter((v) => v.language === 'english').map((v) => v.word.toLowerCase())
      );
      const uniqueItems = freshItems.filter((item) => !prevExisting.has(item.word.toLowerCase()));
      if (uniqueItems.length === 0) return prev;
      return appendActivityAndLog(
        {
          ...prev,
          vocab: [...uniqueItems, ...prev.vocab],
        },
        {
          language: 'english',
          type: 'vocab',
          title: `Lưu ${uniqueItems.length} từ TOEIC VR vào SM-2`,
          minutesSpent: Math.max(1, Math.round(uniqueItems.length / 3)),
        }
      );
    });
    notify('success', `Đã thêm ${freshItems.length} từ mới vào kho ôn tập SM-2.`);
  };

  const handleUpdateVocab = (id: string, updates: Partial<VocabItem>) => {
    setState((prev) => ({
      ...prev,
      vocab: prev.vocab.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    }));
  };

  const handleDeleteVocab = (id: string) => {
    setState((prev) => ({
      ...prev,
      vocab: prev.vocab.filter((v) => v.id !== id),
    }));
  };

  const handleReviewSM2 = (id: string, quality: SM2Quality) => {
    setState((prev) => {
      const target = prev.vocab.find((v) => v.id === id);
      if (!target) return prev;
      const sm2Updates = calculateNextSM2(target, quality);
      const nextVocab = prev.vocab.map((v) => (v.id === id ? { ...v, ...sm2Updates } : v));
      return appendActivityAndLog(
        { ...prev, vocab: nextVocab },
        {
          language: target.language,
          type: 'vocab',
          title: `Ôn từ vựng: ${target.word}`,
          minutesSpent: 1,
        }
      );
    });
  };

  const handleRecordMistake = (payload: {
    source: 'quiz' | 'toeic' | 'lesson' | 'grammar';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }) => {
    setState((prev) => ({
      ...prev,
      mistakes: mergeMistakes(prev.mistakes, [payload]),
    }));
  };

  const handleSaveQuizResult = (
    record: Omit<QuizResultRecord, 'id' | 'date'>,
    mistakes: Array<{
      source: 'quiz';
      language: Language;
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }>
  ) => {
    const fullRecord: QuizResultRecord = {
      ...record,
      id: `qz_${Date.now()}`,
      date: new Date().toISOString(),
    };
    const minutes = Math.max(2, Math.round(record.durationSeconds / 60));
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          quizHistory: [fullRecord, ...prev.quizHistory].slice(0, 60),
          mistakes: mergeMistakes(prev.mistakes, mistakes),
        },
        {
          language: record.language,
          type: 'quiz',
          title: `Daily Quiz (${record.language === 'english' ? 'EN' : 'ZH'}): ${record.scorePercent}%`,
          minutesSpent: minutes,
        }
      )
    );
  };

  const handleSaveWriting = (entry: Omit<WritingEntry, 'id' | 'updatedAt'>) => {
    const full: WritingEntry = {
      ...entry,
      id: `wrt_${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          writingEntries: [full, ...prev.writingEntries].slice(0, 80),
        },
        {
          language: entry.language,
          type: 'writing',
          title: `Luyện viết: ${entry.title}`,
          minutesSpent: 5,
        }
      )
    );
  };

  const handleSaveMockResult = (
    result: Omit<ToeicMockResult, 'id' | 'date'>,
    newMistakes: Array<{
      source: 'toeic';
      language: 'english';
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }>
  ) => {
    const full: ToeicMockResult = {
      ...result,
      id: `tm_${Date.now()}`,
      date: new Date().toISOString(),
    };
    const minutes = Math.max(5, Math.round(result.durationSeconds / 60));
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          toeicMockHistory: [full, ...prev.toeicMockHistory].slice(0, 30),
          mistakes: mergeMistakes(prev.mistakes, newMistakes),
        },
        {
          language: 'english',
          type: 'toeic',
          title: `Thi thử TOEIC: ${result.totalScore}/990`,
          minutesSpent: minutes,
        }
      )
    );
  };

  const handleSaveHskResult = (
    result: Omit<HskMockResult, 'id' | 'date'>,
    newMistakes: Array<{
      source: 'hsk';
      language: 'chinese';
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }>
  ) => {
    const full: HskMockResult = {
      ...result,
      id: `hsk_${Date.now()}`,
      date: new Date().toISOString(),
    };
    const minutes = Math.max(3, Math.round(result.durationSeconds / 60));
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          hskMockHistory: [full, ...prev.hskMockHistory].slice(0, 40),
          mistakes: mergeMistakes(prev.mistakes, newMistakes),
        },
        {
          language: 'chinese',
          type: 'hsk',
          title: `Thi thử ${result.level}: ${result.totalScore}/${result.maxScore}`,
          minutesSpent: minutes,
        }
      )
    );
  };

  const handleToggleWatchedVideo = (videoId: string, title: string, language: 'english' | 'chinese') => {
    const already = state.watchedVideoIds.includes(videoId);
    setState((prev) => {
      if (prev.watchedVideoIds.includes(videoId)) {
        return {
          ...prev,
          watchedVideoIds: prev.watchedVideoIds.filter((id) => id !== videoId),
        };
      }
      return appendActivityAndLog(
        {
          ...prev,
          watchedVideoIds: [...prev.watchedVideoIds, videoId],
        },
        {
          language,
          type: 'video',
          title: `Xem video: ${title}`,
          minutesSpent: 10,
        }
      );
    });
    notify('success', already ? 'Đã bỏ đánh dấu video đã xem.' : 'Đã đánh dấu đã xem video (+10 phút).');
  };

  const handleSaveQuickVocab = (item: {
    language: 'english' | 'chinese';
    word: string;
    pronunciation: string;
    meaningVi: string;
    topic: string;
  }) => {
    const exists = state.vocab.some(
      (v) => v.word.toLowerCase() === item.word.toLowerCase()
    );
    if (exists) {
      notify('info', `"${item.word}" đã có trong kho SM-2.`);
      return;
    }
    const newItem: VocabItem = {
      id: `vidv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      language: item.language,
      word: item.word,
      pronunciation: item.pronunciation,
      partOfSpeech: 'vocab',
      meaningVi: item.meaningVi,
      example: '',
      exampleTranslationVi: '',
      topic: item.topic,
      level: item.language === 'chinese' ? 'HSK 3.0 Level 1' : 'A0',
      isCustom: true,
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewDate: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      vocab: [newItem, ...prev.vocab],
    }));
    notify('success', `Đã lưu "${item.word}" vào kho ôn tập SM-2.`);
  };

  const handleAddCustomVideo = (item: Omit<CustomVideoItem, 'id' | 'addedAt'>) => {
    const newVid: CustomVideoItem = {
      ...item,
      id: `cv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      addedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      customVideos: [newVid, ...prev.customVideos],
    }));
  };

  const handleResolveMistake = (id: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m)),
    }));
  };

  const handleAppendTutorMessages = (msgs: TutorMessage[]) => {
    setState((prev) => ({
      ...prev,
      tutorHistory: [...prev.tutorHistory, ...msgs].slice(-60),
    }));
  };

  const handleCompleteDailyChallenge = () => {
    if (state.dailyChallengeCompletedDate === todayKey) return;
    setState((prev) =>
      appendActivityAndLog(
        {
          ...prev,
          dailyChallengeCompletedDate: todayKey,
        },
        {
          language: 'general',
          type: 'lesson',
          title: 'Hoàn thành thử thách mỗi ngày',
          minutesSpent: 5,
        }
      )
    );
    notify('success', 'Tuyệt vời! Bạn đã hoàn thành thử thách hôm nay (+5 phút).');
  };

  const handleResetAll = () => {
    const fresh = createInitialState();
    setState(fresh);
    setActiveSection('dashboard');
  };

  const renderPage = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardPage
            state={state}
            onNavigate={setActiveSection}
            onOpenPlacement={() => setPlacementOpen(true)}
            onOpenFlagship={(code) => {
              setFlagshipCode(code);
              setActiveSection('flagship');
            }}
            onUpdateDailyGoal={(mins) => {
              updateSettings({ dailyGoalMinutes: mins });
              notify('success', `Đã cập nhật mục tiêu ngày thành ${mins} phút.`);
            }}
            onCompleteDailyChallenge={handleCompleteDailyChallenge}
          />
        );
      case 'flagship':
        return (
          <FlagshipLessonPage
            initialLessonCode={flagshipCode}
            audioRate={state.settings.audioRate}
            completedLessonIds={state.completedLessonIds}
            onCompleteJourney={(code, language, title, minutes) => {
              const id = `flagship_${code}`;
              setState((prev) => {
                if (prev.completedLessonIds.includes(id)) return prev;
                return appendActivityAndLog(
                  { ...prev, completedLessonIds: [...prev.completedLessonIds, id] },
                  { language, type: 'lesson', title: `Hoàn thành hành trình: ${title}`, minutesSpent: minutes }
                );
              });
              notify('success', `Đã lưu hoàn thành ${code} (+${minutes} phút).`);
            }}
            onRecordMistake={handleRecordMistake}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        );
      case 'english':
        return (
          <CourseLessonsPage
            language="english"
            completedLessonIds={state.completedLessonIds}
            audioRate={state.settings.audioRate}
            onCompleteLesson={handleCompleteLesson}
            onOpenFlagship={(code) => {
              setFlagshipCode(code);
              setActiveSection('flagship');
            }}
            onRecordMistake={handleRecordMistake}
            onNotify={notify}
          />
        );
      case 'chinese':
        return (
          <CourseLessonsPage
            language="chinese"
            completedLessonIds={state.completedLessonIds}
            audioRate={state.settings.audioRate}
            onCompleteLesson={handleCompleteLesson}
            onOpenFlagship={(code) => {
              setFlagshipCode(code);
              setActiveSection('flagship');
            }}
            onRecordMistake={handleRecordMistake}
            onNotify={notify}
          />
        );
      case 'vocabulary':
        return (
          <VocabularyPage
            vocab={state.vocab}
            audioRate={state.settings.audioRate}
            onAddVocab={handleAddVocab}
            onUpdateVocab={handleUpdateVocab}
            onDeleteVocab={handleDeleteVocab}
            onReviewSM2={handleReviewSM2}
            onNotify={notify}
          />
        );
      case 'grammar':
        return (
          <GrammarPage
            completedGrammarIds={state.completedGrammarIds}
            audioRate={state.settings.audioRate}
            onCompleteGrammar={handleCompleteGrammar}
            onRecordMistake={handleRecordMistake}
            onNotify={notify}
          />
        );
      case 'quiz':
        return (
          <DailyQuizPage
            quizHistory={state.quizHistory}
            audioRate={state.settings.audioRate}
            onSaveQuizResult={handleSaveQuizResult}
            onNotify={notify}
          />
        );
      case 'speaking':
        return (
          <SpeakingRoomPage
            audioRate={state.settings.audioRate}
            englishLevel={state.settings.englishLevel}
            chineseLevel={state.settings.chineseLevel}
            aiAvailable={aiAvailable}
            aiReason={aiReason}
            onLogSpeaking={(language, title) =>
              setState((prev) =>
                appendActivityAndLog(prev, { language, type: 'speaking', title, minutesSpent: 5 })
              )
            }
            onNotify={notify}
          />
        );
      case 'writing':
        return (
          <WritingRoomPage
            writingEntries={state.writingEntries}
            englishLevel={state.settings.englishLevel}
            chineseLevel={state.settings.chineseLevel}
            aiAvailable={aiAvailable}
            aiReason={aiReason}
            onSaveEntry={handleSaveWriting}
            onDeleteEntry={(id) =>
              setState((prev) => ({
                ...prev,
                writingEntries: prev.writingEntries.filter((w) => w.id !== id),
              }))
            }
            onNotify={notify}
          />
        );
      case 'tutor':
        return (
          <AiTutorPage
            messages={state.tutorHistory}
            englishLevel={state.settings.englishLevel}
            chineseLevel={state.settings.chineseLevel}
            aiAvailable={aiAvailable}
            aiReason={aiReason}
            onAppendMessages={handleAppendTutorMessages}
            onClearHistory={() => setState((prev) => ({ ...prev, tutorHistory: [] }))}
            onNotify={notify}
          />
        );
      case 'toeic':
        return (
          <ToeicMasterPage
            audioRate={state.settings.audioRate}
            mockHistory={state.toeicMockHistory}
            mistakes={state.mistakes}
            onSaveMockResult={handleSaveMockResult}
            onResolveMistake={handleResolveMistake}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        );
      case 'toeic_vocab_vr':
        return (
          <ToeicVocabLabPage
            audioRate={state.settings.audioRate}
            savedWordTexts={savedWordTexts}
            onSaveWordToBank={handleSaveToeicLabWord}
            onSaveWordsBatch={handleSaveToeicLabWordsBatch}
            onLogPractice={(title, minutesSpent) =>
              setState((prev) =>
                appendActivityAndLog(prev, {
                  language: 'english',
                  type: 'toeic',
                  title,
                  minutesSpent,
                })
              )
            }
            onNotify={notify}
          />
        );
      case 'hsk':
        return (
          <HskExamPage
            audioRate={state.settings.audioRate}
            hskMockHistory={state.hskMockHistory}
            mistakes={state.mistakes}
            onSaveHskResult={handleSaveHskResult}
            onResolveMistake={handleResolveMistake}
            onNotify={notify}
          />
        );
      case 'videos':
        return (
          <VideoLibraryPage
            audioRate={state.settings.audioRate}
            watchedVideoIds={state.watchedVideoIds}
            videoNotes={state.videoNotes}
            customVideos={state.customVideos}
            savedWordTexts={savedWordTexts}
            onToggleWatched={handleToggleWatchedVideo}
            onSaveVideoNote={(videoId, note) =>
              setState((prev) => ({
                ...prev,
                videoNotes: { ...prev.videoNotes, [videoId]: note },
              }))
            }
            onAddCustomVideo={handleAddCustomVideo}
            onDeleteCustomVideo={(id) =>
              setState((prev) => ({
                ...prev,
                customVideos: prev.customVideos.filter((c) => c.id !== id),
              }))
            }
            onSaveQuickVocab={handleSaveQuickVocab}
            onNotify={notify}
          />
        );
      case 'resources':
        return <ResourcesPage />;
      case 'progress':
        return <ProgressPage state={state} />;
      case 'settings':
        return (
          <SettingsPage
            state={state}
            onUpdateSettings={updateSettings}
            onImportVocabBatch={(incoming) => {
              const existingKeys = new Set(
                state.vocab.map((v) => `${v.language}:${v.word.trim().toLowerCase()}`)
              );
              const fresh: VocabItem[] = [];
              let skipped = 0;
              for (const row of incoming) {
                const key = `${row.language}:${row.word.trim().toLowerCase()}`;
                if (existingKeys.has(key)) {
                  skipped += 1;
                  continue;
                }
                existingKeys.add(key);
                fresh.push({
                  ...row,
                  id: `imp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                  status: 'new',
                  repetitions: 0,
                  intervalDays: 0,
                  easeFactor: 2.5,
                  nextReviewDate: new Date().toISOString(),
                });
              }
              if (fresh.length > 0) {
                setState((prev) => ({
                  ...prev,
                  vocab: [...fresh, ...prev.vocab],
                }));
              }
              return { added: fresh.length, skipped };
            }}
            onResetAllData={handleResetAll}
            onNotify={notify}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Layout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      theme={state.settings.theme}
      onToggleTheme={() =>
        updateSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' })
      }
      streakDays={state.streakDays}
      todayMinutes={todayMinutes}
      dailyGoalMinutes={state.settings.dailyGoalMinutes}
    >
      {renderPage()}
      <PlacementModal
        open={placementOpen}
        audioRate={state.settings.audioRate}
        onClose={() => setPlacementOpen(false)}
        onSelectDestination={(sec, code) => {
          if (code) setFlagshipCode(code);
          setActiveSection(sec);
        }}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </Layout>
  );
}
