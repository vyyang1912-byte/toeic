import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Play,
  XCircle,
} from 'lucide-react';
import { HskExamLevel, HskMockResult, HskQuestion, MistakeEntry } from '../types';
import { HSK_LEVELS_META, HSK_QUESTIONS } from '../data/hskData';
import { AudioButton } from '../components/AudioButton';
import { formatShortDate, formatTimer } from '../utils/format';

interface HskExamPageProps {
  audioRate: number;
  hskMockHistory: HskMockResult[];
  mistakes: MistakeEntry[];
  onSaveHskResult: (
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
  ) => void;
  onResolveMistake: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type HskTab = 'overview' | 'practice' | 'mock' | 'mistakes';

export function HskExamPage({
  audioRate,
  hskMockHistory,
  mistakes,
  onSaveHskResult,
  onResolveMistake,
  onNotify,
}: HskExamPageProps) {
  const [tab, setTab] = useState<HskTab>('overview');
  const [activeLevel, setActiveLevel] = useState<HskExamLevel>('HSK 1');
  const [showPinyin, setShowPinyin] = useState(true);

  // Practice state
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [practiceChecked, setPracticeChecked] = useState<Record<string, boolean>>({});

  // Mock exam state
  const [mockPhase, setMockPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [mockLevel, setMockLevel] = useState<HskExamLevel>('HSK 1');
  const [mockQuestions, setMockQuestions] = useState<HskQuestion[]>([]);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockIdx, setMockIdx] = useState(0);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(25 * 60);
  const [mockStartedAt, setMockStartedAt] = useState(0);
  const [latestResult, setLatestResult] = useState<HskMockResult | null>(null);

  const hskMistakes = mistakes.filter((m) => m.source === 'hsk');

  useEffect(() => {
    if (mockPhase !== 'running') return;
    if (mockSecondsLeft <= 0) {
      finishMock();
      return;
    }
    const timer = window.setInterval(() => setMockSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockPhase, mockSecondsLeft]);

  const startMock = (level: HskExamLevel) => {
    const meta = HSK_LEVELS_META.find((m) => m.level === level) || HSK_LEVELS_META[0];
    const qs = HSK_QUESTIONS.filter((q) => q.level === level);
    setMockLevel(level);
    setMockQuestions(qs);
    setMockAnswers({});
    setMockIdx(0);
    setMockSecondsLeft(meta.durationMinutes * 60);
    setMockStartedAt(Date.now());
    setMockPhase('running');
    setTab('mock');
  };

  const finishMock = () => {
    const meta = HSK_LEVELS_META.find((m) => m.level === mockLevel) || HSK_LEVELS_META[0];
    let lCorrect = 0;
    let lTotal = 0;
    let rCorrect = 0;
    let rTotal = 0;
    let wCorrect = 0;
    let wTotal = 0;

    const newMistakes: Array<{
      source: 'hsk';
      language: 'chinese';
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }> = [];

    mockQuestions.forEach((q) => {
      const userIdx = mockAnswers[q.id];
      const ok = userIdx === q.correctIndex;
      if (q.section === 'listening') {
        lTotal += 1;
        if (ok) lCorrect += 1;
      } else if (q.section === 'reading') {
        rTotal += 1;
        if (ok) rCorrect += 1;
      } else {
        wTotal += 1;
        if (ok) wCorrect += 1;
      }

      if (!ok) {
        newMistakes.push({
          source: 'hsk',
          language: 'chinese',
          topic: `${q.level} · ${q.topic}`,
          question: q.prompt,
          userAnswer: typeof userIdx === 'number' ? q.options[userIdx] : '(bỏ trống)',
          correctAnswer: q.options[q.correctIndex],
          explanationVi: q.explanationVi,
        });
      }
    });

    const listeningScore = lTotal > 0 ? Math.round((lCorrect / lTotal) * 100) : 0;
    const readingScore = rTotal > 0 ? Math.round((rCorrect / rTotal) * 100) : 0;
    const writingScore = wTotal > 0 ? Math.round((wCorrect / wTotal) * 100) : 0;
    const totalScore =
      mockLevel === 'HSK 3'
        ? listeningScore + readingScore + writingScore
        : listeningScore + readingScore;
    const passed = totalScore >= meta.passScore;
    const durationSeconds = Math.max(10, Math.round((Date.now() - mockStartedAt) / 1000));

    const summary: HskMockResult = {
      id: `hsk_${Date.now()}`,
      date: new Date().toISOString(),
      level: mockLevel,
      listeningCorrect: lCorrect,
      listeningTotal: lTotal,
      readingCorrect: rCorrect,
      readingTotal: rTotal,
      writingCorrect: wCorrect,
      writingTotal: wTotal,
      listeningScore,
      readingScore,
      writingScore,
      totalScore,
      maxScore: meta.maxScore,
      passed,
      durationSeconds,
    };

    onSaveHskResult(
      {
        level: mockLevel,
        listeningCorrect: lCorrect,
        listeningTotal: lTotal,
        readingCorrect: rCorrect,
        readingTotal: rTotal,
        writingCorrect: wCorrect,
        writingTotal: wTotal,
        listeningScore,
        readingScore,
        writingScore,
        totalScore,
        maxScore: meta.maxScore,
        passed,
        durationSeconds,
      },
      newMistakes
    );
    setLatestResult(summary);
    setMockPhase('done');
    onNotify(
      passed ? 'success' : 'info',
      `Đã nộp bài ${mockLevel}! Điểm: ${totalScore}/${meta.maxScore} (${passed ? 'ĐẠT' : 'Cần luyện thêm'}).`
    );
  };

  const practiceList = HSK_QUESTIONS.filter((q) => q.level === activeLevel);
  const currentMockQ = mockQuestions[mockIdx];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E] lg:flex-row lg:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            HSK Exam Room (HSK 1 · 2 · 3)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/75">
            Phòng luyện & thi thử HSK có audio nghe Mandarin, bật/tắt Pinyin, chấm điểm tự động và sổ tay câu sai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/50 dark:text-sky-100"
          >
            {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Pinyin: {showPinyin ? 'Hiện' : 'Ẩn'}
          </button>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-sky-950/70">
            {([
              ['overview', 'Tổng quan'],
              ['practice', 'Luyện đề'],
              ['mock', 'Thi thử bấm giờ'],
              ['mistakes', `Sổ lỗi (${hskMistakes.filter((m) => !m.resolved).length})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap ${
                  tab === id
                    ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-sky-500/30 dark:text-white'
                    : 'text-slate-600 hover:text-[#0F1E36] dark:text-sky-200/75 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {HSK_LEVELS_META.map((meta) => {
            const qCount = HSK_QUESTIONS.filter((q) => q.level === meta.level).length;
            return (
              <div
                key={meta.level}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]"
              >
                <div>
                  <p className="text-xs font-medium text-[#2563EB] dark:text-sky-300">
                    {meta.sectionsVi} · {meta.durationMinutes} phút
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                    {meta.titleVi}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-sky-100/75">
                    {meta.targetVi}
                  </p>
                  <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-sky-300/15 dark:text-sky-200/70 tabular-nums">
                    <p>Từ vựng chuẩn: {meta.vocabCount}</p>
                    <p>
                      Điểm đạt: {meta.passScore}/{meta.maxScore} · {qCount} câu mẫu sẵn sàng
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLevel(meta.level);
                      setTab('practice');
                    }}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40"
                  >
                    Luyện tập
                  </button>
                  <button
                    type="button"
                    onClick={() => startMock(meta.level)}
                    className="flex-1 rounded-xl bg-[#0F1E36] px-3 py-2 text-xs font-medium text-white hover:bg-[#172B4D] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-[#020B18]"
                  >
                    Thi thử
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PRACTICE BY LEVEL */}
      {tab === 'practice' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-sky-950/60">
            {HSK_LEVELS_META.map((m) => (
              <button
                key={m.level}
                type="button"
                onClick={() => setActiveLevel(m.level)}
                className={`rounded-lg px-4 py-2 text-xs font-medium ${
                  activeLevel === m.level
                    ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-sky-500/30 dark:text-white'
                    : 'text-slate-600 dark:text-sky-200/75'
                }`}
              >
                {m.level}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {practiceList.map((q, idx) => {
              const chosen = practiceAnswers[q.id];
              const isChecked = practiceChecked[q.id];
              const ok = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]"
                >
                  <p className="text-xs text-slate-500 dark:text-sky-200/65">
                    {q.level} · Câu {idx + 1} · {q.partLabelVi} · {q.topic}
                  </p>
                  {q.audioScriptZh && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <AudioButton
                        text={q.audioScriptZh}
                        language="chinese"
                        rate={audioRate}
                        label="Nghe audio Mandarin"
                        onError={(m) => onNotify('error', m)}
                      />
                      {isChecked && (
                        <span className="font-zh text-sm text-slate-600 dark:text-sky-200/85">
                          {q.audioScriptZh}
                          {showPinyin && q.audioScriptPinyin ? ` (${q.audioScriptPinyin})` : ''}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-3 font-zh text-base font-semibold text-[#0F1E36] dark:text-white">
                    {q.prompt}
                  </p>
                  {showPinyin && q.promptPinyin && (
                    <p className="mt-0.5 text-xs text-sky-600 dark:text-sky-300">{q.promptPinyin}</p>
                  )}

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setPracticeAnswers((p) => ({ ...p, [q.id]: oi }));
                          setPracticeChecked((p) => ({ ...p, [q.id]: false }));
                        }}
                        className={`rounded-xl border px-3.5 py-2.5 text-left font-zh text-sm ${
                          chosen === oi
                            ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-400 dark:bg-sky-500/25 dark:text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/20 dark:text-sky-100/85 dark:hover:bg-sky-900/35'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (typeof chosen !== 'number') {
                        onNotify('info', 'Hãy chọn đáp án trước khi kiểm tra.');
                        return;
                      }
                      setPracticeChecked((p) => ({ ...p, [q.id]: true }));
                    }}
                    className="mt-4 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
                  >
                    Kiểm tra đáp án
                  </button>

                  {isChecked && (
                    <div
                      className={`mt-3 rounded-lg p-3 text-xs leading-relaxed ${
                        ok
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                      }`}
                    >
                      <strong>{ok ? 'Chính xác!' : `Chưa đúng. Đáp án: ${q.options[q.correctIndex]}`}</strong> — {q.explanationVi}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TIMED MOCK EXAM */}
      {tab === 'mock' && (
        <div className="space-y-6">
          {mockPhase === 'idle' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
                <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                  Chọn cấp độ thi thử HSK
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/75">
                  Bộ đề mô phỏng đủ các phần Nghe – Đọc (và Viết sắp xếp câu cho HSK 3), bấm giờ thực tế và tự động chấm điểm Đạt/Chưa đạt.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {HSK_LEVELS_META.map((m) => (
                    <button
                      key={m.level}
                      type="button"
                      onClick={() => startMock(m.level)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-sky-500 dark:text-[#020B18] dark:hover:bg-sky-400"
                    >
                      <Play className="h-4 w-4" />
                      Bắt đầu {m.level} ({m.durationMinutes}p)
                    </button>
                  ))}
                </div>
              </div>

              {hskMockHistory.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
                  <h4 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                    Lịch sử thi thử HSK
                  </h4>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-sky-300/15 dark:text-sky-200/65">
                        <tr>
                          <th className="py-2 pr-4">Ngày</th>
                          <th className="py-2 pr-4">Cấp độ</th>
                          <th className="py-2 pr-4">Nghe</th>
                          <th className="py-2 pr-4">Đọc</th>
                          <th className="py-2 pr-4">Tổng</th>
                          <th className="py-2">Kết quả</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-sky-300/10 tabular-nums">
                        {hskMockHistory.map((r) => (
                          <tr key={r.id}>
                            <td className="py-2.5 pr-4">{formatShortDate(r.date)}</td>
                            <td className="py-2.5 pr-4 font-medium">{r.level}</td>
                            <td className="py-2.5 pr-4">{r.listeningScore}/100</td>
                            <td className="py-2.5 pr-4">{r.readingScore}/100</td>
                            <td className="py-2.5 pr-4 font-bold text-[#2563EB] dark:text-sky-300">
                              {r.totalScore}/{r.maxScore}
                            </td>
                            <td className="py-2.5">
                              <span
                                className={
                                  r.passed
                                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                                    : 'font-medium text-rose-600 dark:text-rose-400'
                                }
                              >
                                {r.passed ? 'ĐẠT' : 'Chưa đạt'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {mockPhase === 'running' && currentMockQ && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 dark:border-sky-300/20 dark:bg-[#101C2E]">
                <span className="text-sm font-semibold tabular-nums">
                  {mockLevel} · Câu {mockIdx + 1}/{mockQuestions.length} · Đã chọn {Object.keys(mockAnswers).length}
                </span>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#2563EB] dark:text-sky-300 tabular-nums">
                    <Clock className="h-4 w-4" />
                    {formatTimer(mockSecondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={finishMock}
                    className="rounded-lg bg-[#0F1E36] px-4 py-1.5 text-xs font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
                  >
                    Nộp bài
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
                <p className="text-xs text-slate-500 dark:text-sky-200/65">
                  {currentMockQ.partLabelVi} · {currentMockQ.topic}
                </p>
                {currentMockQ.audioScriptZh && (
                  <div className="mt-3">
                    <AudioButton
                      text={currentMockQ.audioScriptZh}
                      language="chinese"
                      rate={audioRate}
                      label="Nghe câu hỏi"
                    />
                  </div>
                )}
                <p className="mt-4 font-zh text-lg font-semibold text-[#0F1E36] dark:text-white">
                  {currentMockQ.prompt}
                </p>
                {showPinyin && currentMockQ.promptPinyin && (
                  <p className="mt-1 text-xs text-sky-600 dark:text-sky-300">{currentMockQ.promptPinyin}</p>
                )}

                <div className="mt-4 space-y-2">
                  {currentMockQ.options.map((opt, oi) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMockAnswers((p) => ({ ...p, [currentMockQ.id]: oi }))}
                      className={`w-full rounded-xl border px-4 py-3 text-left font-zh text-sm ${
                        mockAnswers[currentMockQ.id] === oi
                          ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-400 dark:bg-sky-500/25 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/20 dark:text-sky-100/85 dark:hover:bg-sky-900/35'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <button
                    type="button"
                    disabled={mockIdx === 0}
                    onClick={() => setMockIdx((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium disabled:opacity-40 dark:border-sky-300/25"
                  >
                    Câu trước
                  </button>
                  <button
                    type="button"
                    disabled={mockIdx >= mockQuestions.length - 1}
                    onClick={() => setMockIdx((i) => Math.min(mockQuestions.length - 1, i + 1))}
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white disabled:opacity-40 dark:bg-sky-500 dark:text-[#020B18]"
                  >
                    Câu tiếp theo
                  </button>
                </div>
              </div>
            </div>
          )}

          {mockPhase === 'done' && latestResult && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-sky-300/20 dark:bg-[#101C2E]">
              <p className="text-xs text-slate-500 dark:text-sky-200/70">
                Kết quả thi thử {latestResult.level}
              </p>
              <p className="mt-2 font-display text-5xl font-bold text-[#2563EB] dark:text-sky-300 tabular-nums ocean-title-glow">
                {latestResult.totalScore}/{latestResult.maxScore}
              </p>
              <p
                className={`mt-2 text-sm font-semibold ${
                  latestResult.passed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {latestResult.passed ? 'CHÚC MỪNG — BẠN ĐÃ ĐẠT!' : 'CHƯA ĐẠT — HÃY ÔN LẠI SỔ LỖI'}
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-sky-100/75 tabular-nums">
                Nghe: {latestResult.listeningScore}/100 · Đọc: {latestResult.readingScore}/100
                {latestResult.level === 'HSK 3' ? ` · Viết: ${latestResult.writingScore}/100` : ''}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTab('mistakes')}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium dark:border-sky-300/25"
                >
                  Xem sổ lỗi
                </button>
                <button
                  type="button"
                  onClick={() => setMockPhase('idle')}
                  className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
                >
                  Thi lại
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MISTAKES */}
      {tab === 'mistakes' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Sổ tay câu sai HSK
          </h3>
          {hskMistakes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-sky-200/70">
              Chưa có câu sai HSK nào được lưu. Khi thi thử, câu làm sai sẽ tự động được gom vào đây.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-sky-300/10">
              {hskMistakes.map((m) => (
                <div key={m.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="space-y-1 text-xs">
                    <p className="text-slate-500 dark:text-sky-200/65">{m.topic} · Sai {m.count} lần</p>
                    <p className="font-zh text-sm font-semibold text-[#0F1E36] dark:text-white">{m.question}</p>
                    <p className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Bạn chọn: {m.userAnswer}
                    </p>
                    <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đáp án đúng: {m.correctAnswer}
                    </p>
                    <p className="text-slate-500 dark:text-sky-100/70">{m.explanationVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResolveMistake(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                      m.resolved
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100'
                    }`}
                  >
                    {m.resolved ? 'Đã khắc phục' : 'Đánh dấu đã hiểu'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
