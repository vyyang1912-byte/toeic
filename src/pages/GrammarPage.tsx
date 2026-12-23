import { useMemo, useState } from 'react';
import { CheckCircle2, Search, ChevronRight, ArrowLeft } from 'lucide-react';
import { GrammarLesson, Language } from '../types';
import { GRAMMAR_LESSONS } from '../data/grammarData';
import { AudioButton } from '../components/AudioButton';

interface GrammarPageProps {
  completedGrammarIds: string[];
  audioRate: number;
  onCompleteGrammar: (lesson: GrammarLesson) => void;
  onRecordMistake: (payload: {
    source: 'grammar';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function GrammarPage({
  completedGrammarIds,
  audioRate,
  onCompleteGrammar,
  onRecordMistake,
  onNotify,
}: GrammarPageProps) {
  const [language, setLanguage] = useState<Language>('english');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const langLessons = useMemo(
    () => GRAMMAR_LESSONS.filter((g) => g.language === language),
    [language]
  );

  const levels = useMemo(() => Array.from(new Set(langLessons.map((g) => g.level))), [langLessons]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return langLessons.filter((g) => {
      if (levelFilter !== 'all' && g.level !== levelFilter) return false;
      if (!q) return true;
      return g.title.toLowerCase().includes(q) || g.topic.toLowerCase().includes(q) || g.explanationVi.toLowerCase().includes(q);
    });
  }, [langLessons, search, levelFilter]);

  const selected = GRAMMAR_LESSONS.find((g) => g.id === selectedId) || null;

  if (selected) {
    const done = completedGrammarIds.includes(selected.id);
    const isZh = selected.language === 'chinese';

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setAnswers({});
            setChecked({});
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại thư viện ngữ pháp
        </button>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isZh ? 'Chinese' : 'English'} · {selected.level} · {selected.topic}
              </p>
              <h2 className={`mt-1 font-display text-2xl font-bold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                {selected.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onCompleteGrammar(selected)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                done
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-[#2563EB] text-white hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {done ? 'Đã hoàn thành' : 'Đánh dấu đã hiểu'}
            </button>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                Giải thích
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{selected.explanationVi}</p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="text-xs font-medium text-[#2563EB] dark:text-cyan-400">Công thức / Cấu trúc</p>
              <p className={`mt-1 font-mono text-sm font-medium text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                {selected.formula}
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                Khi nào sử dụng?
              </h3>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{selected.whenToUseVi}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Ví dụ khẳng định</h4>
                <div className="mt-3 space-y-3">
                  {selected.positiveExamples.map((ex) => (
                    <div key={ex.sentence} className="flex items-start justify-between gap-3">
                      <div>
                        <p className={`text-sm font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                          {ex.sentence}
                        </p>
                        {ex.pronunciation && <p className="font-mono text-xs text-slate-500">{ex.pronunciation}</p>}
                        <p className="text-xs text-slate-600 dark:text-slate-300">{ex.translationVi}</p>
                      </div>
                      <AudioButton text={ex.sentence} language={selected.language} rate={audioRate} compact onError={(m) => onNotify('error', m)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-rose-700 dark:text-rose-400">Ví dụ phủ định / Lưu ý</h4>
                <div className="mt-3 space-y-3">
                  {selected.negativeExamples.map((ex) => (
                    <div key={ex.sentence}>
                      <p className={`text-sm font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                        {ex.sentence}
                      </p>
                      {ex.pronunciation && <p className="font-mono text-xs text-slate-500">{ex.pronunciation}</p>}
                      <p className="text-xs text-slate-600 dark:text-slate-300">{ex.translationVi}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                Lỗi thường gặp
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {selected.commonMistakesVi.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>

            {/* Practice */}
            <div className="space-y-4 pt-2">
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                Bài tập áp dụng
              </h3>
              {selected.exercises.map((ex, idx) => {
                const isChecked = checked[ex.id];
                const userAns = (answers[ex.id] || '').trim();
                const isCorrect = userAns.toLowerCase() === ex.correctAnswer.trim().toLowerCase();

                return (
                  <div key={ex.id} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                    <p className="text-sm font-medium text-[#0F1E36] dark:text-white">
                      Câu {idx + 1}: {ex.question}
                    </p>
                    {ex.options ? (
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {ex.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setAnswers((p) => ({ ...p, [ex.id]: opt }));
                              setChecked((p) => ({ ...p, [ex.id]: false }));
                            }}
                            className={`rounded-lg border px-3.5 py-2 text-left text-sm ${
                              answers[ex.id] === opt
                                ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={answers[ex.id] || ''}
                        onChange={(e) => {
                          setAnswers((p) => ({ ...p, [ex.id]: e.target.value }));
                          setChecked((p) => ({ ...p, [ex.id]: false }));
                        }}
                        placeholder="Nhập đáp án..."
                        className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!userAns) {
                          onNotify('info', 'Hãy chọn hoặc nhập đáp án trước.');
                          return;
                        }
                        setChecked((p) => ({ ...p, [ex.id]: true }));
                        if (!isCorrect) {
                          onRecordMistake({
                            source: 'grammar',
                            language: selected.language,
                            topic: selected.topic,
                            question: ex.question,
                            userAnswer: userAns,
                            correctAnswer: ex.correctAnswer,
                            explanationVi: ex.explanationVi,
                          });
                        }
                      }}
                      className="mt-3 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB]"
                    >
                      Kiểm tra
                    </button>
                    {isChecked && (
                      <div
                        className={`mt-3 rounded-lg p-3 text-xs leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                        }`}
                      >
                        <strong>{isCorrect ? 'Đúng!' : `Sai. Đáp án đúng: ${ex.correctAnswer}.`}</strong> {ex.explanationVi}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Phòng Ngữ Pháp (English & Chinese HSK 3.0)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Công thức rõ ràng, ví dụ song ngữ, lỗi thường gặp và bài tập kiểm tra ngay
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {([
            ['english', 'English Grammar'],
            ['chinese', 'Chinese Grammar'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setLanguage(id);
                setLevelFilter('all');
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                language === id
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm điểm ngữ pháp..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-[#101C2E] dark:text-white"
          />
        </div>
        <select
          aria-label="Lọc cấp độ ngữ pháp"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-[#101C2E] dark:text-slate-200"
        >
          <option value="all">Tất cả cấp độ</option>
          {levels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const done = completedGrammarIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E] dark:hover:border-blue-500"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.level} · {item.topic}
                  {done ? ' · Đã học' : ''}
                </p>
                <h3 className={`mt-1 font-display text-base font-semibold text-[#0F1E36] dark:text-white ${item.language === 'chinese' ? 'font-zh' : ''}`}>
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {item.explanationVi}
                </p>
              </div>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
