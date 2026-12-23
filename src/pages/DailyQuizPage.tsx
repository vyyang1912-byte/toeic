import { useEffect, useState } from 'react';
import { Clock, RotateCcw, CheckCircle2, XCircle, Play } from 'lucide-react';
import { Language, QuizQuestion, QuizResultRecord } from '../types';
import { QUIZ_BANK } from '../data/quizData';
import { AudioButton } from '../components/AudioButton';
import { formatTimer, formatShortDate } from '../utils/format';

interface DailyQuizPageProps {
  quizHistory: QuizResultRecord[];
  audioRate: number;
  onSaveQuizResult: (record: Omit<QuizResultRecord, 'id' | 'date'>, mistakes: Array<{
    source: 'quiz';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }>) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type QuizPhase = 'config' | 'running' | 'review';

export function DailyQuizPage({ quizHistory, audioRate, onSaveQuizResult, onNotify }: DailyQuizPageProps) {
  const [phase, setPhase] = useState<QuizPhase>('config');
  const [language, setLanguage] = useState<Language>('english');
  const [difficulty, setDifficulty] = useState<'all' | 'beginner' | 'elementary' | 'intermediate'>('all');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchingState, setMatchingState] = useState<Record<string, Record<string, string>>>({});
  const [orderState, setOrderState] = useState<Record<string, string[]>>({});
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [startedAt, setStartedAt] = useState<number>(0);

  const startQuiz = () => {
    const pool = QUIZ_BANK.filter(
      (q) => q.language === language && (difficulty === 'all' || q.difficulty === difficulty)
    );
    const chosenPool = pool.length > 0 ? pool : QUIZ_BANK.filter((q) => q.language === language);
    const shuffled = [...chosenPool].sort(() => Math.random() - 0.5).slice(0, Math.min(questionCount, chosenPool.length));

    setQuestions(shuffled);
    setAnswers({});
    setMatchingState({});
    setOrderState({});
    setSecondsLeft(shuffled.length * 45);
    setStartedAt(Date.now());
    setPhase('running');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      submitQuiz();
      return;
    }
    const timer = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const isQuestionCorrect = (q: QuizQuestion): { correct: boolean; userDisplay: string; expectedDisplay: string } => {
    if (q.type === 'matching' && q.matchingPairs) {
      const userMap = matchingState[q.id] || {};
      const allRight = q.matchingPairs.every((p) => userMap[p.left] === p.right);
      const userDisplay = q.matchingPairs.map((p) => `${p.left}→${userMap[p.left] || '?'}`).join(', ');
      const expectedDisplay = q.matchingPairs.map((p) => `${p.left}→${p.right}`).join(', ');
      return { correct: allRight, userDisplay, expectedDisplay };
    }
    if (q.type === 'sentence_order') {
      const words = orderState[q.id] || [];
      const joined = language === 'chinese' ? words.join('') : words.join(' ');
      const cleanUser = joined.replace(/\s+/g, ' ').trim();
      const cleanExpected = q.correctAnswer.replace(/\s+/g, ' ').trim();
      return {
        correct: cleanUser.toLowerCase() === cleanExpected.toLowerCase(),
        userDisplay: cleanUser || '(bỏ trống)',
        expectedDisplay: cleanExpected,
      };
    }
    const val = (answers[q.id] || '').trim();
    return {
      correct: val.toLowerCase() === q.correctAnswer.trim().toLowerCase(),
      userDisplay: val || '(bỏ trống)',
      expectedDisplay: q.correctAnswer,
    };
  };

  const submitQuiz = () => {
    let correctCount = 0;
    const wrongTopics: string[] = [];
    const wrongIds: string[] = [];
    const mistakes: Array<{
      source: 'quiz';
      language: Language;
      topic: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      explanationVi: string;
    }> = [];

    questions.forEach((q) => {
      const res = isQuestionCorrect(q);
      if (res.correct) {
        correctCount += 1;
      } else {
        wrongTopics.push(q.topic);
        wrongIds.push(q.id);
        mistakes.push({
          source: 'quiz',
          language: q.language,
          topic: q.topic,
          question: q.prompt,
          userAnswer: res.userDisplay,
          correctAnswer: res.expectedDisplay,
          explanationVi: q.explanationVi,
        });
      }
    });

    const durationSeconds = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
    const scorePercent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    onSaveQuizResult(
      {
        language,
        difficulty,
        quizType: 'mixed',
        totalQuestions: questions.length,
        correctCount,
        scorePercent,
        durationSeconds,
        wrongTopics,
        wrongQuestionIds: wrongIds,
      },
      mistakes
    );
    setPhase('review');
    onNotify('success', `Đã nộp bài! Bạn đạt ${correctCount}/${questions.length} (${scorePercent}%).`);
  };

  if (phase === 'config') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Cấu hình Daily Quiz
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Bao gồm đầy đủ dạng bài: trắc nghiệm, điền chỗ trống, nối từ, sắp xếp câu, dịch, nghe hiểu, ngữ pháp và từ vựng. Đáp án chỉ hiển thị sau khi nộp bài.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">Ngôn ngữ</p>
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(['english', 'chinese'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLanguage(l)}
                    className={`flex-1 rounded-lg py-2 text-xs font-medium ${
                      language === l
                        ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {l === 'english' ? 'English' : 'Chinese'}
                  </button>
                ))}
              </div>
            </div>

            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Độ khó
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'all' | 'beginner' | 'elementary' | 'intermediate')}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="all">Tổng hợp</option>
                <option value="beginner">Cơ bản (Beginner)</option>
                <option value="elementary">Sơ trung cấp (Elementary)</option>
                <option value="intermediate">Trung cấp / TOEIC</option>
              </select>
            </label>

            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Số lượng câu hỏi
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value={5}>5 câu</option>
                <option value={8}>8 câu</option>
                <option value={12}>12 câu (tối đa theo ngân hàng)</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={startQuiz}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Play className="h-4 w-4" />
            Bắt đầu làm bài
          </button>
        </div>

        {/* History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Lịch sử bài kiểm tra
          </h3>
          {quizHistory.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Chưa có bài kiểm tra nào. Hãy bắt đầu bài Daily Quiz đầu tiên để theo dõi sự tiến bộ!
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Ngày</th>
                    <th className="py-2.5 pr-4 font-medium">Ngôn ngữ</th>
                    <th className="py-2.5 pr-4 font-medium">Kết quả</th>
                    <th className="py-2.5 pr-4 font-medium">Thời gian</th>
                    <th className="py-2.5 font-medium">Chủ đề cần ôn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {quizHistory.slice(0, 10).map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-3 pr-4 tabular-nums">{formatShortDate(rec.date)}</td>
                      <td className="py-3 pr-4">{rec.language === 'english' ? 'English' : 'Chinese'}</td>
                      <td className="py-3 pr-4 font-semibold tabular-nums">
                        {rec.correctCount}/{rec.totalQuestions} ({rec.scorePercent}%)
                      </td>
                      <td className="py-3 pr-4 tabular-nums">{formatTimer(rec.durationSeconds)}</td>
                      <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                        {rec.wrongTopics.length > 0 ? Array.from(new Set(rec.wrongTopics)).join(', ') : 'Không có lỗi'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'review') {
    const correctTotal = questions.filter((q) => isQuestionCorrect(q).correct).length;
    const pct = Math.round((correctTotal / questions.length) * 100);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Kết quả bài kiểm tra</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
              {correctTotal} / {questions.length} ({pct}%)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPhase('config')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            Làm bài mới
          </button>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const res = isQuestionCorrect(q);
            return (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Câu {i + 1} · {q.type.replace('_', ' ')} · {q.topic}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0F1E36] dark:text-white">{q.prompt}</p>
                  </div>
                  {res.correct ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      <CheckCircle2 className="h-4 w-4" /> Đúng
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                      <XCircle className="h-4 w-4" /> Sai
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p>Bạn chọn: <strong className={res.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>{res.userDisplay}</strong></p>
                  {!res.correct && <p>Đáp án đúng: <strong className="text-emerald-700 dark:text-emerald-300">{res.expectedDisplay}</strong></p>}
                  <p className="pt-1 leading-relaxed text-slate-500 dark:text-slate-400">{q.explanationVi}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-xs dark:border-slate-800 dark:bg-[#101C2E]">
        <span className="text-sm font-semibold text-[#0F1E36] dark:text-white tabular-nums">
          {language === 'english' ? 'English Quiz' : 'Chinese Quiz'} · {questions.length} câu hỏi
        </span>
        <div className="flex items-center gap-4">
          <span className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${secondsLeft < 60 ? 'text-rose-600' : 'text-[#2563EB] dark:text-cyan-400'}`}>
            <Clock className="h-4 w-4" />
            {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={submitQuiz}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            Nộp bài
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {questions.map((q, idx) => {
          const ordered = orderState[q.id] || [];
          const remainingWords = (q.wordsToOrder || []).filter((w) => {
            const usedCount = ordered.filter((x) => x === w).length;
            const totalCount = (q.wordsToOrder || []).filter((x) => x === w).length;
            return usedCount < totalCount;
          });

          return (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Câu {idx + 1} · {q.topic} · {q.type.replace('_', ' ')}
              </p>
              <p className={`mt-1.5 text-base font-semibold text-[#0F1E36] dark:text-white ${q.language === 'chinese' ? 'font-zh' : ''}`}>
                {q.prompt}
              </p>

              {q.audioText && (
                <div className="mt-3">
                  <AudioButton
                    text={q.audioText}
                    language={q.language}
                    rate={audioRate}
                    label="Nghe câu hỏi"
                    onError={(msg) => onNotify('error', msg)}
                  />
                </div>
              )}

              {q.options && (
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        answers[q.id] === opt
                          ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {(q.type === 'fill_blank' || q.type === 'translation') && (
                <input
                  type="text"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Nhập câu trả lời của bạn..."
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              )}

              {q.type === 'sentence_order' && q.wordsToOrder && (
                <div className="mt-4 space-y-3">
                  <div className="min-h-[48px] flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
                    {ordered.length === 0 ? (
                      <span className="text-xs text-slate-400">Nhấn các từ bên dưới để xếp câu...</span>
                    ) : (
                      ordered.map((w, wi) => (
                        <button
                          key={`${w}-${wi}`}
                          type="button"
                          onClick={() =>
                            setOrderState((prev) => ({
                              ...prev,
                              [q.id]: ordered.filter((_, i) => i !== wi),
                            }))
                          }
                          className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-sm font-medium text-white"
                        >
                          {w}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {remainingWords.map((w, wi) => (
                      <button
                        key={`${w}-pool-${wi}`}
                        type="button"
                        onClick={() =>
                          setOrderState((prev) => ({
                            ...prev,
                            [q.id]: [...(prev[q.id] || []), w],
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-[#0F1E36] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {q.type === 'matching' && q.matchingPairs && (
                <div className="mt-4 space-y-2.5">
                  {q.matchingPairs.map((pair) => (
                    <div key={pair.left} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
                      <div className={`rounded-lg bg-slate-50 px-3.5 py-2 text-sm font-medium text-[#0F1E36] dark:bg-slate-800/70 dark:text-white ${q.language === 'chinese' ? 'font-zh' : ''}`}>
                        {pair.left}
                      </div>
                      <select
                        aria-label={`Chọn nghĩa cho ${pair.left}`}
                        value={matchingState[q.id]?.[pair.left] || ''}
                        onChange={(e) =>
                          setMatchingState((prev) => ({
                            ...prev,
                            [q.id]: {
                              ...(prev[q.id] || {}),
                              [pair.left]: e.target.value,
                            },
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="">-- Chọn nghĩa --</option>
                        {q.matchingPairs?.map((optPair) => (
                          <option key={optPair.right} value={optPair.right}>
                            {optPair.right}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={submitQuiz}
          className="rounded-xl bg-[#0F1E36] px-6 py-3 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB] dark:hover:bg-blue-700"
        >
          Hoàn thành & nộp bài
        </button>
      </div>
    </div>
  );
}
