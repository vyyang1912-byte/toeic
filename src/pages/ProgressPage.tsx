import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppState } from '../types';
import { ENGLISH_LESSONS } from '../data/englishLessons';
import { CHINESE_LESSONS } from '../data/chineseLessons';
import { GRAMMAR_LESSONS } from '../data/grammarData';
import { getTodayKey } from '../utils/sm2';
import { formatStudyDuration } from '../utils/format';

interface ProgressPageProps {
  state: AppState;
}

export function ProgressPage({ state }: ProgressPageProps) {
  const [range, setRange] = useState<'week' | 'month'>('week');

  const totalMinutes = state.dailyLogs.reduce((sum, l) => sum + l.minutes, 0);
  const enCompleted = ENGLISH_LESSONS.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const zhCompleted = CHINESE_LESSONS.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const grammarCompleted = GRAMMAR_LESSONS.filter((g) => state.completedGrammarIds.includes(g.id)).length;

  const vocabLearned = state.vocab.filter((v) => v.status !== 'new').length;
  const vocabMastered = state.vocab.filter((v) => v.status === 'mastered').length;

  const avgQuizScore =
    state.quizHistory.length > 0
      ? Math.round(state.quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / state.quizHistory.length)
      : 0;

  const studySeries = useMemo(() => {
    const days = range === 'week' ? 7 : 30;
    const now = new Date();
    const out: Array<{ label: string; minutes: number; english: number; chinese: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getTodayKey(d);
      const log = state.dailyLogs.find((l) => l.date === key);
      out.push({
        label:
          range === 'week'
            ? d.toLocaleDateString('vi-VN', { weekday: 'short' })
            : `${d.getDate()}/${d.getMonth() + 1}`,
        minutes: Math.round(log?.minutes ?? 0),
        english: Math.round(log?.englishMinutes ?? 0),
        chinese: Math.round(log?.chineseMinutes ?? 0),
      });
    }
    return out;
  }, [state.dailyLogs, range]);

  const quizSeries = useMemo(() => {
    return [...state.quizHistory]
      .slice(0, 10)
      .reverse()
      .map((q, idx) => ({
        label: `#${idx + 1}`,
        score: q.scorePercent,
      }));
  }, [state.quizHistory]);

  const weakTopics = useMemo(() => {
    const counts = new Map<string, number>();
    state.mistakes.forEach((m) => {
      if (m.resolved) return;
      const key = `${m.language === 'chinese' ? 'ZH' : 'EN'} · ${m.topic}`;
      counts.set(key, (counts.get(key) || 0) + m.count);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [state.mistakes]);

  const frequentMistakes = useMemo(() => {
    return [...state.mistakes]
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [state.mistakes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Tiến Độ Học Tập (My Progress)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Mọi chỉ số bên dưới đều được tính toán trực tiếp từ dữ liệu học thật đã lưu trên trình duyệt.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setRange('week')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              range === 'week'
                ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            7 ngày
          </button>
          <button
            type="button"
            onClick={() => setRange('month')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              range === 'month'
                ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            30 ngày
          </button>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng giờ học</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {formatStudyDuration(totalMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Chuỗi: {state.streakDays} ngày</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Từ vựng</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {vocabMastered} thuộc
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">Đã học {vocabLearned}/{state.vocab.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Bài học hoàn thành</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {enCompleted + zhCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            EN: {enCompleted}/{ENGLISH_LESSONS.length} · ZH: {zhCompleted}/{CHINESE_LESSONS.length} · NP: {grammarCompleted}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Điểm Quiz trung bình</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {state.quizHistory.length > 0 ? `${avgQuizScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {state.quizHistory.length} bài đã làm
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Thời gian học ({range === 'week' ? '7 ngày' : '30 ngày'})
          </h3>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="english" name="English (p)" stroke="#2563EB" fill="#2563EB" fillOpacity={0.18} />
                <Area type="monotone" dataKey="chinese" name="Chinese (p)" stroke="#7C6DF2" fill="#7C6DF2" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Biểu đồ điểm Quiz gần đây
          </h3>
          {quizSeries.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Hoàn thành bài Daily Quiz để xem biểu đồ tiến bộ tại đây.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="score" name="Điểm (%)" fill="#0891B2" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Weak Topics + Frequent Mistakes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Chủ đề cần cải thiện
          </h3>
          {weakTopics.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Chưa ghi nhận chủ đề yếu nào. Tiếp tục luyện tập để hệ thống phát hiện điểm cần củng cố.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {weakTopics.map(([topic, count]) => (
                <li key={topic} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700 dark:text-slate-200">{topic}</span>
                  <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                    {count} lỗi
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Câu hỏi thường sai
          </h3>
          {frequentMistakes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Chưa có câu hỏi sai nào được ghi nhận.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {frequentMistakes.map((m) => (
                <li key={m.id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-[#0F1E36] dark:text-white">{m.question}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Đáp án đúng: {m.correctAnswer} · Sai {m.count} lần
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
