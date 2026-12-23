import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  Glasses,
  Info,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { FLAGSHIP_LESSONS, FlagshipLessonSpec } from '../data/curriculumMap';
import { AudioButton } from '../components/AudioButton';
import { Language, NavSection } from '../types';

interface FlagshipLessonPageProps {
  initialLessonCode?: 'E05' | 'Z05';
  audioRate: number;
  completedLessonIds: string[];
  onCompleteJourney: (code: 'E05' | 'Z05', language: Language, title: string, minutes: number) => void;
  onRecordMistake: (payload: {
    source: 'lesson';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type RubricState = 'tự làm' | 'có gợi ý' | 'chưa quan sát';

interface DialogueLogItem {
  role: 'npc' | 'user';
  text: string;
  pronunciation?: string;
  translationVi?: string;
  usedHint?: boolean;
  isSurprise?: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/[.,?!，。？！’‘'"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function FlagshipLessonPage({
  initialLessonCode = 'E05',
  audioRate,
  completedLessonIds,
  onCompleteJourney,
  onRecordMistake,
  onNavigate,
  onNotify,
}: FlagshipLessonPageProps) {
  const [lessonCode, setLessonCode] = useState<'E05' | 'Z05'>(initialLessonCode);
  const lesson: FlagshipLessonSpec = FLAGSHIP_LESSONS[lessonCode];
  const isZh = lesson.language === 'chinese';

  useEffect(() => {
    setLessonCode(initialLessonCode);
  }, [initialLessonCode]);

  // Display preferences
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showViSubtitles, setShowViSubtitles] = useState(true);

  // WebXR capability check (honest status)
  const [xrStatus, setXrStatus] = useState<'idle' | 'supported' | 'unsupported' | 'error'>('idle');

  // Step state: 1..5
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Stage 1: Listening discrimination
  const [s1Round, setS1Round] = useState(0);
  const [s1Choice, setS1Choice] = useState<number | null>(null);
  const [s1Checked, setS1Checked] = useState(false);

  // Stage 2: Token sentence building
  const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
  const [s2Checked, setS2Checked] = useState(false);
  const [s2Correct, setS2Correct] = useState(false);

  // Stage 3: Menu reading & order writing
  const [s3Input, setS3Input] = useState('');
  const [s3Checked, setS3Checked] = useState(false);
  const [s3Passed, setS3Passed] = useState(false);

  // Stage 4: Café dialogue room + hold-to-speak + transcript confirm + 4-criterion rubric
  const [turnIdx, setTurnIdx] = useState(0);
  const [dialogueLog, setDialogueLog] = useState<DialogueLogItem[]>([]);
  const [draftReply, setDraftReply] = useState('');
  const [pendingTranscript, setPendingTranscript] = useState<string | null>(null);
  const [showHintForTurn, setShowHintForTurn] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [usedHintThisTurn, setUsedHintThisTurn] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const [rubric, setRubric] = useState<{
    correctDrink: RubricState;
    correctSizeOrQty: RubricState;
    handledMistake: RubricState;
    askedOrGotPrice: RubricState;
  }>({
    correctDrink: 'chưa quan sát',
    correctSizeOrQty: 'chưa quan sát',
    handledMistake: 'chưa quan sát',
    askedOrGotPrice: 'chưa quan sát',
  });

  // Stage 5: Swap challenge + review error drill
  const [swapInput, setSwapInput] = useState('');
  const [swapChecked, setSwapChecked] = useState(false);
  const [swapPassed, setSwapPassed] = useState(false);
  const [reviewChoice, setReviewChoice] = useState<number | null>(null);
  const [reviewChecked, setReviewChecked] = useState(false);
  const [followUpChoice, setFollowUpChoice] = useState<number | null>(null);
  const [followUpChecked, setFollowUpChecked] = useState(false);

  const resetLessonState = (target: FlagshipLessonSpec) => {
    setStage(1);
    setS1Round(0);
    setS1Choice(null);
    setS1Checked(false);
    setSelectedTokenIndices([]);
    setS2Checked(false);
    setS2Correct(false);
    setS3Input('');
    setS3Checked(false);
    setS3Passed(false);
    setTurnIdx(0);
    const firstTurn = target.dialogueTurns[0];
    setDialogueLog([
      {
        role: 'npc',
        text: firstTurn.npcLine,
        pronunciation: firstTurn.npcPronunciation,
        translationVi: firstTurn.npcTranslationVi,
      },
    ]);
    setDraftReply('');
    setPendingTranscript(null);
    setShowHintForTurn(false);
    setUsedHintThisTurn(false);
    setSpeechNotice(null);
    setRubric({
      correctDrink: 'chưa quan sát',
      correctSizeOrQty: 'chưa quan sát',
      handledMistake: 'chưa quan sát',
      askedOrGotPrice: 'chưa quan sát',
    });
    setSwapInput('');
    setSwapChecked(false);
    setSwapPassed(false);
    setReviewChoice(null);
    setReviewChecked(false);
    setFollowUpChoice(null);
    setFollowUpChecked(false);
  };

  useEffect(() => {
    resetLessonState(lesson);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonCode]);

  const checkWebXR = async () => {
    try {
      const nav = navigator as Navigator & {
        xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
      };
      if (nav.xr && typeof nav.xr.isSessionSupported === 'function') {
        const ok = await nav.xr.isSessionSupported('immersive-vr');
        setXrStatus(ok ? 'supported' : 'unsupported');
      } else {
        setXrStatus('unsupported');
      }
    } catch {
      setXrStatus('error');
    }
  };

  // Stage 1 handler
  const currentS1 = lesson.stage1Rounds[s1Round];
  const handleCheckS1 = () => {
    if (s1Choice === null) {
      onNotify('info', 'Hãy chọn một đáp án trước khi kiểm tra.');
      return;
    }
    setS1Checked(true);
    const chosen = currentS1.options[s1Choice];
    if (!chosen.correct) {
      onRecordMistake({
        source: 'lesson',
        language: lesson.language,
        topic: `${lesson.code} · Nghe phân biệt`,
        question: currentS1.promptVi,
        userAnswer: chosen.label,
        correctAnswer: currentS1.options.find((o) => o.correct)?.label || '',
        explanationVi: currentS1.explanationVi,
      });
    }
  };

  // Stage 2 handler
  const assembledSentence = selectedTokenIndices
    .map((idx) => lesson.stage2Tokens[idx])
    .join(isZh ? '' : ' ');

  const handleCheckS2 = () => {
    if (selectedTokenIndices.length === 0) {
      onNotify('info', 'Hãy bấm chọn các thẻ từ để dựng câu.');
      return;
    }
    const normalized = normalizeAnswer(assembledSentence);
    const ok = lesson.stage2AcceptedAnswers.some((ans) => normalizeAnswer(ans) === normalized);
    setS2Checked(true);
    setS2Correct(ok);
    if (!ok) {
      onRecordMistake({
        source: 'lesson',
        language: lesson.language,
        topic: `${lesson.code} · Dựng câu`,
        question: isZh ? 'Dựng câu: Tôi muốn một cốc trà' : 'Dựng câu: Tôi muốn một ly cà phê cỡ nhỏ',
        userAnswer: assembledSentence,
        correctAnswer: lesson.stage2AcceptedAnswers[0],
        explanationVi: lesson.stage2ExplanationVi,
      });
    }
  };

  // Stage 3 handler
  const handleCheckS3 = () => {
    const val = normalizeAnswer(s3Input);
    if (!val) {
      onNotify('info', 'Hãy nhập câu gọi món dựa trên menu.');
      return;
    }
    const hits = lesson.stage3CheckKeywords.filter((kw) => val.includes(normalizeAnswer(kw)));
    const passed = isZh ? hits.length >= 1 : hits.length >= 2;
    setS3Passed(passed);
    setS3Checked(true);
    if (!passed) {
      onRecordMistake({
        source: 'lesson',
        language: lesson.language,
        topic: `${lesson.code} · Đọc menu & viết đơn`,
        question: lesson.stage3PromptVi,
        userAnswer: s3Input,
        correctAnswer: lesson.stage3ModelAnswer,
        explanationVi: `Cần nêu rõ món và cỡ/lượng. Câu gợi ý: ${lesson.stage3ModelAnswer}`,
      });
    }
  };

  // Stage 4: Voice input with confirm/edit transcript
  const handleToggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechNotice(
        'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (SpeechRecognition). Bạn hoàn toàn có thể gõ văn bản hoặc chọn câu trả lời nhanh bên dưới.'
      );
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = isZh ? 'zh-CN' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
        if (transcript) {
          setPendingTranscript(transcript);
          setSpeechNotice(
            'Lưu ý bảo mật: âm thanh có thể được dịch vụ trình duyệt xử lý. Ứng dụng KHÔNG chấm điểm phát âm/thanh điệu từ văn bản.'
          );
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setSpeechNotice(
          'Không nhận được micro hoặc bị từ chối quyền. Bạn hãy gõ câu trả lời bằng văn bản.'
        );
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      setSpeechNotice('Đang nghe... Nhấn lần nữa để dừng và kiểm tra lại câu nhận diện.');
    } catch {
      setIsListening(false);
      setSpeechNotice('Không thể khởi động micro. Vui lòng dùng ô nhập văn bản.');
    }
  };

  const dialogueDone = turnIdx >= lesson.dialogueTurns.length;
  const currentTurn = lesson.dialogueTurns[Math.min(turnIdx, lesson.dialogueTurns.length - 1)];

  const submitUserDialogueTurn = (rawText: string, wasHinted: boolean) => {
    const clean = rawText.trim();
    if (!clean || dialogueDone) return;

    const norm = normalizeAnswer(clean);
    const matches = currentTurn.acceptedPatterns.some((pat) => norm.includes(normalizeAnswer(pat)));

    const nextLog: DialogueLogItem[] = [
      ...dialogueLog,
      { role: 'user', text: clean, usedHint: wasHinted },
    ];

    // Update 4-criterion rubric honestly
    const label: RubricState = wasHinted ? 'có gợi ý' : 'tự làm';
    setRubric((prev) => {
      const next = { ...prev };
      if (turnIdx === 0) {
        if (isZh) {
          if (norm.includes('茶') || norm.includes('cha')) next.correctDrink = label;
          if (norm.includes('一杯') || norm.includes('yi bei')) next.correctSizeOrQty = label;
        } else {
          if (norm.includes('coffee')) next.correctDrink = label;
          if (norm.includes('small')) next.correctSizeOrQty = label;
        }
      }
      if (turnIdx === 1 && matches) {
        next.handledMistake = label;
      }
      if (turnIdx === 2) {
        if (
          norm.includes('how much') ||
          norm.includes('多少') ||
          norm.includes('duo shao') ||
          norm.includes('duoshao')
        ) {
          next.askedOrGotPrice = label;
        }
      }
      if (turnIdx === 3 && prev.askedOrGotPrice === 'chưa quan sát' && matches) {
        next.askedOrGotPrice = 'có gợi ý';
      }
      return next;
    });

    if (!matches) {
      setShowHintForTurn(true);
      setUsedHintThisTurn(true);
      setDialogueLog(nextLog);
      setDraftReply('');
      setPendingTranscript(null);
      onNotify('info', `Gợi ý sửa câu: ${currentTurn.hintVi}`);
      return;
    }

    const nextIdx = turnIdx + 1;
    if (nextIdx < lesson.dialogueTurns.length) {
      const nextNpc = lesson.dialogueTurns[nextIdx];
      nextLog.push({
        role: 'npc',
        text: nextNpc.npcLine,
        pronunciation: nextNpc.npcPronunciation,
        translationVi: nextNpc.npcTranslationVi,
        isSurprise: nextNpc.isSurpriseMistake,
      });
    }
    setDialogueLog(nextLog);
    setTurnIdx(nextIdx);
    setDraftReply('');
    setPendingTranscript(null);
    setShowHintForTurn(false);
    setUsedHintThisTurn(false);
  };

  // Stage 5 handlers
  const handleCheckSwap = () => {
    const val = normalizeAnswer(swapInput);
    if (!val) {
      onNotify('info', 'Hãy nhập câu xử lý tình huống đổi kịch bản.');
      return;
    }
    const ok = lesson.swapAcceptedPatterns.some((pat) => val.includes(normalizeAnswer(pat)));
    setSwapPassed(ok);
    setSwapChecked(true);
  };

  const journeyId = `flagship_${lesson.code}`;
  const isCompleted = completedLessonIds.includes(journeyId);

  const handleFinishJourney = () => {
    onCompleteJourney(lesson.code, lesson.language, lesson.title, lesson.durationMinutes);
  };

  return (
    <div className="space-y-6">
      {/* Header & Switches */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-medium text-sky-600 dark:text-sky-300">
              Hành trình hoàn chỉnh Đợt 1 · Bản nháp mẫu (chưa có giáo viên duyệt)
            </p>
            <h2 className={`mt-1 font-display text-2xl font-bold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
              {lesson.title}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-sky-100/80">
              {lesson.subtitleVi}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-sky-200/70">
              Mục tiêu (Can-do): {lesson.canDoVi}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(['E05', 'Z05'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLessonCode(code)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  lessonCode === code
                    ? 'bg-[#0F1E36] text-white dark:bg-sky-500 dark:text-[#020B18]'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40'
                }`}
              >
                {code === 'E05' ? 'English · E05' : '中文 · Z05'}
              </button>
            ))}
          </div>
        </div>

        {/* Accessibility & 3D / WebXR bar */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-sky-300/15">
          <button
            type="button"
            onClick={() => setShowPronunciation((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40"
          >
            {showPronunciation ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showPronunciation ? `Đang hiện ${isZh ? 'Pinyin' : 'IPA'}` : `Đã ẩn ${isZh ? 'Pinyin' : 'IPA'}`}
          </button>

          <button
            type="button"
            onClick={() => setShowViSubtitles((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40"
          >
            {showViSubtitles ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showViSubtitles ? 'Đang hiện phụ đề Việt' : 'Đã ẩn phụ đề Việt'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('toeic_vocab_vr')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/40 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-[#0F1E36] hover:bg-sky-500/25 dark:text-sky-100"
          >
            <Box className="h-3.5 w-3.5" />
            Mở Phòng 3D Quán Cà Phê
          </button>

          <button
            type="button"
            onClick={checkWebXR}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40"
          >
            <Glasses className="h-3.5 w-3.5" />
            Kiểm tra WebXR (kính VR)
          </button>

          {xrStatus !== 'idle' && (
            <span className="text-xs text-slate-600 dark:text-sky-200/85">
              {xrStatus === 'supported'
                ? 'Thiết bị báo hỗ trợ WebXR immersive-vr — trạng thái thực tế: Chưa thử kính thật.'
                : 'Trình duyệt/thiết bị này chưa hỗ trợ kính VR — bạn vẫn dùng đầy đủ chế độ 3D & hội thoại phẳng.'}
            </span>
          )}
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {[
          { num: 1, label: '1. Nghe phân biệt' },
          { num: 2, label: '2. Dựng câu' },
          { num: 3, label: '3. Đọc menu & viết' },
          { num: 4, label: '4. Hội thoại quán' },
          { num: 5, label: '5. Đổi cảnh & ôn lỗi' },
        ].map((step) => {
          const active = stage === step.num;
          const passed = stage > step.num;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setStage(step.num as 1 | 2 | 3 | 4 | 5)}
              className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-medium transition-colors ${
                active
                  ? 'border-[#2563EB] bg-[#0F1E36] text-white dark:border-sky-300 dark:bg-sky-500/25 dark:text-white'
                  : passed
                    ? 'border-emerald-300/50 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/35 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-sky-300/15 dark:bg-[#101C2E] dark:text-sky-200/70'
              }`}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      {/* Compact Vocab & Grammar Reference Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-sky-200/65">
              Từ vựng trọng tâm của bài ({lesson.vocab.length} từ)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {lesson.vocab.map((v) => (
                <div
                  key={v.term}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-sky-300/15 dark:bg-sky-950/35"
                >
                  <div className="min-w-0">
                    <p className={`font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh text-lg' : 'text-sm'}`}>
                      {v.term}
                    </p>
                    {showPronunciation && (
                      <p className="font-mono text-[11px] text-slate-500 dark:text-sky-200/70">
                        {v.pronunciation}
                      </p>
                    )}
                    {showViSubtitles && (
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-sky-100/80">
                        {v.meaningVi}
                      </p>
                    )}
                  </div>
                  <AudioButton
                    text={v.term}
                    language={lesson.language}
                    rate={audioRate}
                    compact
                    onError={(m) => onNotify('error', m)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-sky-200/60 bg-sky-50/70 p-4 dark:border-sky-300/20 dark:bg-sky-950/45">
            <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
              {lesson.grammarTitleVi}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-sky-100/85">
              {lesson.grammarNoteVi}
            </p>
          </div>
        </div>
      </div>

      {/* STAGE 1: Listening Discrimination */}
      {stage === 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Chặng 1: Nghe & phân biệt ({s1Round + 1}/{lesson.stage1Rounds.length})
            </h3>
            <div className="flex gap-1.5">
              {lesson.stage1Rounds.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setS1Round(idx);
                    setS1Choice(null);
                    setS1Checked(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    s1Round === idx
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-slate-200 text-slate-600 dark:border-sky-300/25 dark:text-sky-100'
                  }`}
                >
                  Lần {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 text-sm text-slate-600 dark:text-sky-100/85">{currentS1.promptVi}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <AudioButton
              text={currentS1.audioText}
              language={lesson.language}
              rate={audioRate}
              label="Phát câu nghe"
              onError={(m) => onNotify('error', m)}
            />
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-sky-200/70">
              <Volume2 className="h-3.5 w-3.5" />
              Âm thanh dùng trình đọc giọng nói trên thiết bị (Web Speech).
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {currentS1.options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setS1Choice(idx);
                  setS1Checked(false);
                }}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  s1Choice === idx
                    ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/20 dark:text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/20 dark:text-sky-100/85 dark:hover:bg-sky-900/30'
                }`}
              >
                <p className="text-sm font-semibold">{opt.label}</p>
                {showViSubtitles && (
                  <p className={`mt-1 text-xs text-slate-500 dark:text-sky-200/70 ${isZh ? 'font-zh' : ''}`}>
                    {opt.sub}
                  </p>
                )}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCheckS1}
              className="rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-sky-500 dark:text-[#020B18]"
            >
              Kiểm tra đáp án
            </button>
            <button
              type="button"
              onClick={() => {
                if (s1Round < lesson.stage1Rounds.length - 1) {
                  setS1Round((r) => r + 1);
                  setS1Choice(null);
                  setS1Checked(false);
                } else {
                  setStage(2);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100"
            >
              {s1Round < lesson.stage1Rounds.length - 1 ? 'Sang lần 2 (đổi chi tiết)' : 'Sang chặng 2: Dựng câu'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {s1Checked && s1Choice !== null && (
            <div
              className={`mt-4 rounded-xl p-4 text-sm ${
                currentS1.options[s1Choice].correct
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              <p className="font-semibold">
                {currentS1.options[s1Choice].correct ? 'Chính xác!' : 'Chưa đúng — hãy nghe lại.'}
              </p>
              <p className="mt-1 text-xs">{currentS1.explanationVi}</p>
            </div>
          )}
        </section>
      )}

      {/* STAGE 2: Token Sentence Building */}
      {stage === 2 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
            Chặng 2: Dựng câu bằng thẻ từ
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/85">
            {isZh
              ? 'Bấm theo thứ tự để tạo câu: “Tôi muốn một cốc trà”.'
              : 'Bấm theo thứ tự để tạo câu: “Tôi muốn một ly cà phê cỡ nhỏ”.'}
          </p>

          <div className="mt-4 min-h-[58px] rounded-xl border border-dashed border-sky-300/60 bg-slate-50 p-3 dark:bg-sky-950/35">
            {selectedTokenIndices.length === 0 ? (
              <span className="text-xs text-slate-400">Chạm các thẻ bên dưới để xếp câu...</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedTokenIndices.map((tokIdx, pos) => (
                  <button
                    key={`${tokIdx}-${pos}`}
                    type="button"
                    onClick={() => {
                      setSelectedTokenIndices((prev) => prev.filter((_, i) => i !== pos));
                      setS2Checked(false);
                    }}
                    className={`rounded-lg bg-[#0F1E36] px-3.5 py-2 font-semibold text-white dark:bg-sky-500 dark:text-[#020B18] ${isZh ? 'font-zh text-base' : 'text-sm'}`}
                  >
                    {lesson.stage2Tokens[tokIdx]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {lesson.stage2Tokens.map((tok, idx) => {
              const used = selectedTokenIndices.includes(idx);
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setSelectedTokenIndices((prev) => [...prev, idx]);
                    setS2Checked(false);
                  }}
                  className={`rounded-lg border px-4 py-2 font-semibold transition-colors disabled:opacity-35 ${
                    isZh ? 'font-zh text-base' : 'text-sm'
                  } border-slate-200 bg-white text-[#0F1E36] hover:border-[#2563EB] dark:border-sky-300/25 dark:bg-sky-950/50 dark:text-white`}
                >
                  {tok}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setSelectedTokenIndices([]);
                setS2Checked(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-slate-500 hover:text-[#0F1E36] dark:text-sky-200/70"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Xếp lại
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCheckS2}
              className="rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-sky-500 dark:text-[#020B18]"
            >
              Kiểm tra câu
            </button>
            <button
              type="button"
              onClick={() => setStage(3)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#0F1E36] dark:border-sky-300/25 dark:text-sky-100"
            >
              Sang chặng 3: Đọc menu & viết
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {s2Checked && (
            <div
              className={`mt-4 rounded-xl p-4 text-sm ${
                s2Correct
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <p className="font-semibold">
                {s2Correct ? 'Chuẩn xác! (Chấp nhận có hoặc không dấu chấm cuối câu)' : 'Thứ tự chưa khớp.'}
              </p>
              <p className="mt-1 text-xs">
                {s2Correct ? lesson.stage2ExplanationVi : lesson.stage2MissingHintVi}
              </p>
            </div>
          )}
        </section>
      )}

      {/* STAGE 3: Simulated Menu Reading & Writing */}
      {stage === 3 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
            Chặng 3: Đọc menu giả lập & viết đơn
          </h3>
          <div className="mt-3 rounded-xl border border-sky-300/35 bg-[#04162D] px-5 py-4 text-center text-sky-50">
            <p className="text-[11px] tracking-widest text-sky-300 uppercase">MENU QUÁN</p>
            <p className={`mt-1.5 text-lg font-bold ${isZh ? 'font-zh' : ''}`}>{lesson.stage3Menu}</p>
          </div>
          <p className="mt-4 text-sm text-slate-700 dark:text-sky-100/90">{lesson.stage3PromptVi}</p>
          <input
            type="text"
            value={s3Input}
            onChange={(e) => {
              setS3Input(e.target.value);
              setS3Checked(false);
            }}
            placeholder={lesson.stage3Placeholder}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/40 dark:text-white"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCheckS3}
              className="rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
            >
              Kiểm tra đơn viết tay
            </button>
            <button
              type="button"
              onClick={() => setStage(4)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#0F1E36] dark:border-sky-300/25 dark:text-sky-100"
            >
              Sang chặng 4: Hội thoại quán
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {s3Checked && (
            <div
              className={`mt-4 rounded-xl p-4 text-sm ${
                s3Passed
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <p className="font-semibold">{s3Passed ? 'Đạt yêu cầu gọi món!' : 'Cần rõ món và cỡ/lượng hơn.'}</p>
              <p className={`mt-1 text-xs ${isZh ? 'font-zh' : ''}`}>Mẫu tham khảo: {lesson.stage3ModelAnswer}</p>
            </div>
          )}
        </section>
      )}

      {/* STAGE 4: Café Dialogue Room + Hold-to-Speak + Confirm Transcript + 4-Criterion Rubric */}
      {stage === 4 && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E] lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                Chặng 4: Hội thoại quán cà phê (có tình huống nhầm đơn)
              </h3>
              <button
                type="button"
                onClick={() => resetLessonState(lesson)}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0F1E36] dark:text-sky-200/75"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Chơi lại từ đầu
              </button>
            </div>

            <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-sky-300/15 dark:bg-[#031224]/70">
              {dialogueLog.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      item.role === 'user'
                        ? 'bg-[#2563EB] text-white dark:bg-sky-500 dark:text-[#020B18]'
                        : item.isSurprise
                          ? 'border border-amber-300/60 bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100'
                          : 'border border-slate-200 bg-white text-[#0F1E36] dark:border-sky-300/20 dark:bg-sky-950/55 dark:text-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className={`font-semibold ${isZh ? 'font-zh text-base' : ''}`}>{item.text}</p>
                      {item.role === 'npc' && (
                        <AudioButton
                          text={item.text}
                          language={lesson.language}
                          rate={audioRate}
                          compact
                          onError={(m) => onNotify('error', m)}
                        />
                      )}
                    </div>
                    {item.role === 'npc' && showPronunciation && item.pronunciation && (
                      <p className="mt-0.5 font-mono text-[11px] opacity-75">{item.pronunciation}</p>
                    )}
                    {item.role === 'npc' && showViSubtitles && item.translationVi && (
                      <p className="mt-1 text-xs opacity-85">{item.translationVi}</p>
                    )}
                    {item.usedHint && (
                      <p className="mt-1 text-[10px] opacity-75">(có gợi ý)</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!dialogueDone ? (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-sky-200/85">
                  <span>
                    <strong>Mục tiêu lượt {turnIdx + 1}:</strong> {currentTurn.userGoalVi}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHintForTurn(true);
                      setUsedHintThisTurn(true);
                    }}
                    className="font-medium text-[#2563EB] hover:underline dark:text-sky-300"
                  >
                    Xem gợi ý
                  </button>
                </div>

                {showHintForTurn && (
                  <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-slate-700 dark:border-sky-300/20 dark:bg-sky-950/50 dark:text-sky-100">
                    {currentTurn.hintVi}
                  </p>
                )}

                {/* Confirm / Edit transcript step after speech input */}
                {pendingTranscript !== null && (
                  <div className="rounded-xl border border-cyan-300/50 bg-cyan-50/70 p-3 dark:bg-sky-950/70">
                    <p className="text-xs font-semibold text-[#0F1E36] dark:text-sky-200">
                      Xác nhận hoặc sửa lại câu nhận diện trước khi gửi:
                    </p>
                    <input
                      type="text"
                      value={pendingTranscript}
                      onChange={(e) => setPendingTranscript(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-[#020B18] dark:text-white"
                    />
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => submitUserDialogueTurn(pendingTranscript, usedHintThisTurn)}
                        className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Xác nhận & gửi
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingTranscript(null)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-sky-300/25"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={draftReply}
                    onChange={(e) => setDraftReply(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        submitUserDialogueTurn(draftReply, usedHintThisTurn);
                      }
                    }}
                    placeholder={isZh ? 'Gõ chữ Hán hoặc Pinyin...' : 'Gõ câu trả lời tiếng Anh...'}
                    className="min-w-[180px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/40 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={isListening ? 'Dừng nói' : 'Nhấn để nói'}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap ${
                      isListening
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    {isListening ? 'Dừng' : 'Nói'}
                  </button>
                  <button
                    type="button"
                    onClick={() => submitUserDialogueTurn(draftReply, usedHintThisTurn)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F1E36] px-4 py-2.5 text-xs font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Gửi
                  </button>
                </div>

                {speechNotice && (
                  <p className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-sky-200/70">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {speechNotice}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {currentTurn.quickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => submitUserDialogueTurn(qr, true)}
                      className={`rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-[#2563EB] dark:border-sky-300/20 dark:bg-sky-950/40 dark:text-sky-100 ${isZh ? 'font-zh' : ''}`}
                    >
                      Chọn nhanh: {qr}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                <span>Hoàn tất hội thoại quán cà phê! Kiểm tra bảng 4 tiêu chí bên phải rồi sang chặng 5.</span>
                <button
                  type="button"
                  onClick={() => setStage(5)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  Sang chặng 5 <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 4-Criterion Rubric Panel */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-300/20 dark:bg-[#101C2E]">
            <h4 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
              Bảng chấm 4 tiêu chí giao tiếp
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-sky-200/70">
              Chấm theo nội dung văn bản: <strong>tự làm</strong>, <strong>có gợi ý</strong> hoặc <strong>chưa quan sát</strong>. Không bịa điểm phát âm/thanh điệu.
            </p>
            <div className="mt-4 space-y-2.5">
              {[
                { label: 'Đúng món đồ uống', val: rubric.correctDrink },
                { label: 'Đúng lượng / cỡ', val: rubric.correctSizeOrQty },
                { label: 'Xử lý nhầm đơn', val: rubric.handledMistake },
                { label: 'Hỏi / hiểu giá tiền', val: rubric.askedOrGotPrice },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-sky-300/15 dark:bg-sky-950/35"
                >
                  <span className="text-slate-700 dark:text-sky-100">{row.label}</span>
                  <span
                    className={`font-semibold ${
                      row.val === 'tự làm'
                        ? 'text-emerald-600 dark:text-emerald-300'
                        : row.val === 'có gợi ý'
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-slate-400 dark:text-sky-200/50'
                    }`}
                  >
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </section>
      )}

      {/* STAGE 5: Swap Challenge + Error-Correction Drills */}
      {stage === 5 && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
            <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Chặng 5A: Thử thách đổi kịch bản (không nhìn mẫu)
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-sky-100/85">
              {lesson.swapChallengeVi}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="text"
                value={swapInput}
                onChange={(e) => {
                  setSwapInput(e.target.value);
                  setSwapChecked(false);
                }}
                placeholder="Nhập câu xử lý tình huống mới..."
                className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/40 dark:text-white"
              />
              <button
                type="button"
                onClick={handleCheckSwap}
                className="rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
              >
                Kiểm tra
              </button>
            </div>
            {swapChecked && (
              <div
                className={`mt-3 rounded-xl p-3.5 text-xs ${
                  swapPassed
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                }`}
              >
                <strong>{swapPassed ? 'Tốt lắm!' : 'Gợi ý thêm:'}</strong> Mẫu tham khảo:{' '}
                <span className={isZh ? 'font-zh' : ''}>{lesson.swapModelAnswer}</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-500" />
              <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                Chặng 5B: Ôn lỗi mục tiêu & luyện lại ngay
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className={`text-sm font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                  {lesson.reviewQuestion.prompt}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {lesson.reviewQuestion.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setReviewChoice(idx);
                        setReviewChecked(true);
                        if (idx !== lesson.reviewQuestion.correctIndex) {
                          onRecordMistake({
                            source: 'lesson',
                            language: lesson.language,
                            topic: `${lesson.code} · Kiểm thử lỗi`,
                            question: lesson.reviewQuestion.prompt,
                            userAnswer: opt,
                            correctAnswer: lesson.reviewQuestion.options[lesson.reviewQuestion.correctIndex],
                            explanationVi: lesson.reviewQuestion.explanationVi,
                          });
                        }
                      }}
                      className={`rounded-xl border px-4 py-2.5 text-left text-sm ${
                        reviewChoice === idx
                          ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/20 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/20 dark:text-sky-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {reviewChecked && reviewChoice !== null && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-700 dark:text-sky-100/90">
                    {reviewChoice === lesson.reviewQuestion.correctIndex ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    )}
                    <span>{lesson.reviewQuestion.explanationVi}</span>
                  </p>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-sky-300/15">
                <p className={`text-sm font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                  {lesson.reviewQuestion.followUpPrompt}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {lesson.reviewQuestion.followUpOptions.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setFollowUpChoice(idx);
                        setFollowUpChecked(true);
                      }}
                      className={`rounded-xl border px-4 py-2.5 text-left text-sm ${
                        followUpChoice === idx
                          ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/20 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/20 dark:text-sky-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {followUpChecked && followUpChoice !== null && (
                  <p className="mt-2 text-xs text-slate-700 dark:text-sky-100/90">
                    {followUpChoice === lesson.reviewQuestion.followUpCorrectIndex ? 'Chính xác! ' : 'Lưu ý: '}
                    {lesson.reviewQuestion.followUpExplanationVi}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-sky-300/15">
              <p className="text-xs text-slate-500 dark:text-sky-200/70">
                Mẹo ôn tập: đánh dấu hoàn thành để lưu tiến độ và quay lại vào ngày mai.
              </p>
              <button
                type="button"
                onClick={handleFinishJourney}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'bg-[#2563EB] text-white hover:bg-blue-700 dark:bg-sky-500 dark:text-[#020B18]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? `Đã hoàn thành ${lesson.code}` : `Hoàn thành bài ${lesson.code} (+${lesson.durationMinutes}p)`}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
