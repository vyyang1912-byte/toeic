import { useEffect, useState } from 'react';
import { Clock, CheckCircle2, XCircle, Play, ArrowRight } from 'lucide-react';
import { MistakeEntry, NavSection, ToeicMockResult, ToeicPart, ToeicQuestion } from '../types';
import {
  buildFullToeicMockTest,
  estimateToeicSectionScore,
  TOEIC_PARTS_INFO,
  TOEIC_PRACTICE_QUESTIONS,
} from '../data/toeicData';
import { AudioButton } from '../components/AudioButton';
import { formatShortDate, formatTimer } from '../utils/format';

interface ToeicMasterPageProps {
  audioRate: number;
  mockHistory: ToeicMockResult[];
  mistakes: MistakeEntry[];
  onSaveMockResult: (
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
  ) => void;
  onResolveMistake: (id: string) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type ToeicTab = 'overview' | 'parts' | 'mock' | 'mistakes';

export function ToeicMasterPage({
  audioRate,
  mockHistory,
  mistakes,
  onSaveMockResult,
  onResolveMistake,
  onNavigate,
  onNotify,
}: ToeicMasterPageProps) {
  const [tab, setTab] = useState<ToeicTab>('overview');
  const [activePart, setActivePart] = useState<ToeicPart>('part5');
  const [partAnswers, setPartAnswers] = useState<Record<string, number>>({});
  const [partChecked, setPartChecked] = useState<Record<string, boolean>>({});

  // Full 200-question mock test state
  const [mockPhase, setMockPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [mockQuestions, setMockQuestions] = useState<ToeicQuestion[]>([]);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockIdx, setMockIdx] = useState(0);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(120 * 60);
  const [mockStartedAt, setMockStartedAt] = useState(0);
  const [latestResult, setLatestResult] = useState<ToeicMockResult | null>(null);

  const toeicMistakes = mistakes.filter((m) => m.source === 'toeic');

  useEffect(() => {
    if (mockPhase !== 'running') return;
    if (mockSecondsLeft <= 0) {
      finishMockTest();
      return;
    }
    const timer = window.setInterval(() => setMockSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockPhase, mockSecondsLeft]);

  const startMockTest = () => {
    const test = buildFullToeicMockTest();
    setMockQuestions(test);
    setMockAnswers({});
    setMockIdx(0);
    setMockSecondsLeft(120 * 60);
    setMockStartedAt(Date.now());
    setMockPhase('running');
    setTab('mock');
  };

  const finishMockTest = () => {
    let listeningCorrect = 0;
    let readingCorrect = 0;
    const wrongIds: string[] = [];
    const sampleMistakes: Array<{
      source: 'toeic';
      language: 'english';
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }> = [];

    mockQuestions.forEach((q) => {
      const userIdx = mockAnswers[q.id];
      const isRight = userIdx === q.correctIndex;
      if (isRight) {
        if (q.section === 'listening') listeningCorrect += 1;
        else readingCorrect += 1;
      } else {
        wrongIds.push(q.id);
        if (sampleMistakes.length < 15) {
          sampleMistakes.push({
            source: 'toeic',
            language: 'english',
            topic: `${q.part.toUpperCase()} · ${q.topic}`,
            question: q.question,
            userAnswer: typeof userIdx === 'number' ? q.options[userIdx] : '(bỏ trống)',
            correctAnswer: q.options[q.correctIndex],
            explanationVi: q.explanationVi,
          });
        }
      }
    });

    const listeningScore = estimateToeicSectionScore(listeningCorrect, 100);
    const readingScore = estimateToeicSectionScore(readingCorrect, 100);
    const durationSeconds = Math.max(10, Math.round((Date.now() - mockStartedAt) / 1000));

    const summary: ToeicMockResult = {
      id: `tm_${Date.now()}`,
      date: new Date().toISOString(),
      listeningCorrect,
      readingCorrect,
      totalQuestions: mockQuestions.length,
      listeningScore,
      readingScore,
      totalScore: listeningScore + readingScore,
      durationSeconds,
      wrongQuestionIds: wrongIds,
    };

    onSaveMockResult(
      {
        listeningCorrect,
        readingCorrect,
        totalQuestions: mockQuestions.length,
        listeningScore,
        readingScore,
        totalScore: listeningScore + readingScore,
        durationSeconds,
        wrongQuestionIds: wrongIds,
      },
      sampleMistakes
    );
    setLatestResult(summary);
    setMockPhase('done');
    onNotify(
      'success',
      `Đã nộp bài luyện! Đúng ${listeningCorrect + readingCorrect}/${mockQuestions.length} câu (không phải điểm quy đổi chính thức ETS).`
    );
  };

  const partQuestions = TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === activePart);
  const currentMockQ = mockQuestions[mockIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            TOEIC Master Room
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Luyện tập nguyên bản đầy đủ 7 Part (Listening & Reading), đề thi thử 200 câu / 120 phút và sổ tay câu sai.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {([
            ['overview', 'Tổng quan'],
            ['parts', 'Luyện 7 Part'],
            ['mock', 'Thi thử 200 câu'],
            ['mistakes', `Sổ lỗi (${toeicMistakes.filter((m) => !m.resolved).length})`],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap ${
                tab === id
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TOEIC_PARTS_INFO.map((p) => (
              <button
                key={p.part}
                type="button"
                onClick={() => {
                  setActivePart(p.part);
                  setTab('parts');
                }}
                className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E]"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {p.section === 'listening' ? 'Listening' : 'Reading'} · {p.standardCount} câu chuẩn
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                  {p.label}: {p.titleVi}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{p.tipVi}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('speaking')}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E]"
            >
              <div>
                <p className="text-xs text-slate-500">Bổ trợ kỹ năng</p>
                <p className="mt-0.5 font-semibold text-[#0F1E36] dark:text-white">TOEIC Speaking Practice</p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('writing')}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E]"
            >
              <div>
                <p className="text-xs text-slate-500">Bổ trợ kỹ năng</p>
                <p className="mt-0.5 font-semibold text-[#0F1E36] dark:text-white">TOEIC Writing Practice</p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('toeic_vocab_vr')}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E]"
            >
              <div>
                <p className="text-xs text-slate-500">Học thực tế 3D</p>
                <p className="mt-0.5 font-semibold text-[#0F1E36] dark:text-white">Phòng VR từ vựng TOEIC</p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>
      )}

      {/* PARTS 1-7 PRACTICE */}
      {tab === 'parts' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800/80">
            {TOEIC_PARTS_INFO.map((p) => (
              <button
                key={p.part}
                type="button"
                onClick={() => setActivePart(p.part)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                  activePart === p.part
                    ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {partQuestions.map((q, idx) => {
              const chosen = partAnswers[q.id];
              const isChecked = partChecked[q.id];
              const isCorrect = chosen === q.correctIndex;

              return (
                <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {q.part.toUpperCase()} · Câu {idx + 1} · {q.topic}
                  </p>
                  {q.imageUrl && (
                    <img
                      src={q.imageUrl}
                      alt={q.topic}
                      referrerPolicy="no-referrer"
                      className="mt-3 h-56 w-full max-w-md rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                  {q.passage && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap dark:border-slate-700 dark:bg-slate-800/50">
                      {q.passageTitle && <p className="mb-1.5 font-semibold">{q.passageTitle}</p>}
                      {q.passage}
                    </div>
                  )}
                  {q.audioScript && (
                    <div className="mt-3">
                      <AudioButton
                        text={q.audioScript}
                        language="english"
                        rate={audioRate}
                        label="Nghe audio"
                        onError={(m) => onNotify('error', m)}
                      />
                    </div>
                  )}
                  <p className="mt-3 text-sm font-semibold text-[#0F1E36] dark:text-white">{q.question}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setPartAnswers((prev) => ({ ...prev, [q.id]: oi }));
                          setPartChecked((prev) => ({ ...prev, [q.id]: false }));
                        }}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm ${
                          chosen === oi
                            ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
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
                      setPartChecked((prev) => ({ ...prev, [q.id]: true }));
                    }}
                    className="mt-4 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB]"
                  >
                    Kiểm tra đáp án
                  </button>
                  {isChecked && (
                    <div
                      className={`mt-3 rounded-lg p-3 text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                      }`}
                    >
                      <strong>{isCorrect ? 'Chính xác!' : `Chưa đúng. Đáp án: ${q.options[q.correctIndex]}`}</strong> — {q.explanationVi}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FULL 200-Q MOCK TEST */}
      {tab === 'mock' && (
        <div className="space-y-6">
          {mockPhase === 'idle' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
                <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                  Luyện quản lý thời gian TOEIC L&amp;R (200 câu · 120 phút)
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-sky-100/85">
                  Cấu trúc gồm 100 câu Listening (Part 1–4) và 100 câu Reading (Part 5–7), kèm đồng hồ 120 phút và Answer Sheet. <strong>Lưu ý trung thực:</strong> ETS dùng thang quy đổi điểm 10–990 độc quyền theo từng mã đề — ứng dụng <strong>chỉ báo số câu đúng / tổng câu</strong> và KHÔNG coi phép nhân % × 990 là điểm TOEIC chính thức. Ngoài ra, bộ đề tự soạn dùng câu mẫu lặp lại để luyện nhịp làm bài.
                </p>
                <button
                  type="button"
                  onClick={startMockTest}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Play className="h-4 w-4" />
                  Bắt đầu thi thử 120 phút
                </button>
              </div>

              {mockHistory.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
                  <h4 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                    Lịch sử điểm thi thử
                  </h4>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
                        <tr>
                          <th className="py-2 pr-4">Ngày</th>
                          <th className="py-2 pr-4">Listening (đúng/100)</th>
                          <th className="py-2 pr-4">Reading (đúng/100)</th>
                          <th className="py-2 pr-4">Tổng số câu đúng</th>
                          <th className="py-2">Thời gian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                        {mockHistory.map((m) => (
                          <tr key={m.id}>
                            <td className="py-2.5 pr-4">{formatShortDate(m.date)}</td>
                            <td className="py-2.5 pr-4">{m.listeningCorrect}/100 câu</td>
                            <td className="py-2.5 pr-4">{m.readingCorrect}/100 câu</td>
                            <td className="py-2.5 pr-4 font-bold text-[#2563EB] dark:text-cyan-400">
                              {m.listeningCorrect + m.readingCorrect}/{m.totalQuestions} câu
                            </td>
                            <td className="py-2.5">{formatTimer(m.durationSeconds)}</td>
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
              <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-xs dark:border-slate-800 dark:bg-[#101C2E]">
                <span className="text-sm font-semibold tabular-nums">
                  Câu {mockIdx + 1} / 200 · Đã trả lời {Object.keys(mockAnswers).length}/200
                </span>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#2563EB] dark:text-cyan-400 tabular-nums">
                    <Clock className="h-4 w-4" />
                    {formatTimer(mockSecondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={finishMockTest}
                    className="rounded-lg bg-[#0F1E36] px-4 py-1.5 text-xs font-medium text-white dark:bg-[#2563EB]"
                  >
                    Nộp bài
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] lg:col-span-2">
                  <p className="text-xs text-slate-500">
                    {currentMockQ.section.toUpperCase()} · {currentMockQ.part.toUpperCase()} · {currentMockQ.topic}
                  </p>
                  {currentMockQ.imageUrl && (
                    <img
                      src={currentMockQ.imageUrl}
                      alt={currentMockQ.topic}
                      referrerPolicy="no-referrer"
                      className="mt-3 h-52 w-full max-w-md rounded-xl object-cover"
                    />
                  )}
                  {currentMockQ.passage && (
                    <div className="mt-3 rounded-xl bg-slate-50 p-4 text-sm whitespace-pre-wrap dark:bg-slate-800/60">
                      {currentMockQ.passage}
                    </div>
                  )}
                  {currentMockQ.audioScript && (
                    <div className="mt-3">
                      <AudioButton text={currentMockQ.audioScript} language="english" rate={audioRate} label="Nghe câu hỏi" />
                    </div>
                  )}
                  <p className="mt-4 text-base font-semibold text-[#0F1E36] dark:text-white">{currentMockQ.question}</p>
                  <div className="mt-4 space-y-2">
                    {currentMockQ.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMockAnswers((p) => ({ ...p, [currentMockQ.id]: oi }))}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-sm ${
                          mockAnswers[currentMockQ.id] === oi
                            ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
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
                      className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
                    >
                      Câu trước
                    </button>
                    <button
                      type="button"
                      disabled={mockIdx >= mockQuestions.length - 1}
                      onClick={() => setMockIdx((i) => Math.min(mockQuestions.length - 1, i + 1))}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
                    >
                      Câu tiếp theo
                    </button>
                  </div>
                </div>

                {/* 200-slot Answer Sheet */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101C2E]">
                  <p className="mb-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Answer Sheet (1–200)
                  </p>
                  <div className="grid max-h-[420px] grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                    {mockQuestions.map((q, i) => {
                      const answered = typeof mockAnswers[q.id] === 'number';
                      const active = i === mockIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setMockIdx(i)}
                          className={`rounded-md py-1.5 text-[11px] font-medium tabular-nums ${
                            active
                              ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                              : answered
                                ? 'bg-blue-100 text-[#0F1E36] dark:bg-blue-900/50 dark:text-blue-200'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {mockPhase === 'done' && latestResult && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-[#101C2E]">
              <p className="text-xs text-slate-500 dark:text-sky-200/75">
                Kết quả thô bài tự luyện (không phải điểm quy đổi ETS 10–990)
              </p>
              <p className="mt-2 font-display text-5xl font-bold text-[#2563EB] dark:text-cyan-400 tabular-nums">
                {latestResult.listeningCorrect + latestResult.readingCorrect}/{latestResult.totalQuestions}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                Listening: {latestResult.listeningCorrect}/100 câu · Reading: {latestResult.readingCorrect}/100 câu
              </p>
              <p className="mx-auto mt-2 max-w-lg text-xs text-slate-500 dark:text-sky-200/70">
                ETS quy đổi điểm theo độ khó từng bộ đề chính thức. Để biết điểm chuẩn, hãy thi thử trực tiếp qua nguồn chính thức ETS hoặc IIG Việt Nam.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTab('mistakes')}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium dark:border-slate-700"
                >
                  Xem sổ lỗi
                </button>
                <button
                  type="button"
                  onClick={() => setMockPhase('idle')}
                  className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white"
                >
                  Quay lại
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MISTAKE NOTEBOOK */}
      {tab === 'mistakes' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Sổ tay câu sai TOEIC
          </h3>
          {toeicMistakes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Chưa có câu sai TOEIC nào được lưu. Khi làm bài thi thử, câu sai sẽ tự động được gom vào đây.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {toeicMistakes.map((m) => (
                <div key={m.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="space-y-1 text-xs">
                    <p className="text-slate-500">{m.topic} · Sai {m.count} lần</p>
                    <p className="text-sm font-semibold text-[#0F1E36] dark:text-white">{m.question}</p>
                    <p className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Bạn chọn: {m.userAnswer}
                    </p>
                    <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đáp án đúng: {m.correctAnswer}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{m.explanationVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResolveMistake(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                      m.resolved
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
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
