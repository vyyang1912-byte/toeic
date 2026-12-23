import { useState, useMemo } from 'react';
import { CheckCircle2, Circle, ChevronRight, ArrowLeft, BookOpen, Info } from 'lucide-react';
import { Language, Lesson } from '../types';
import { ENGLISH_LESSONS, ENGLISH_LEVELS } from '../data/englishLessons';
import { CHINESE_CURRICULUM_META, CHINESE_LESSONS, CHINESE_STAGES } from '../data/chineseLessons';
import { CHINESE_12_MODULES, ENGLISH_12_MODULES } from '../data/curriculumMap';
import { AudioButton } from '../components/AudioButton';

interface CourseLessonsPageProps {
  language: Language;
  completedLessonIds: string[];
  audioRate: number;
  onCompleteLesson: (lesson: Lesson) => void;
  onOpenFlagship?: (code: 'E05' | 'Z05') => void;
  onRecordMistake: (payload: {
    source: 'lesson';
    language: Language;
    topic: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    explanationVi: string;
  }) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function CourseLessonsPage({
  language,
  completedLessonIds,
  audioRate,
  onCompleteLesson,
  onOpenFlagship,
  onRecordMistake,
  onNotify,
}: CourseLessonsPageProps) {
  const isZh = language === 'chinese';
  const lessons = isZh ? CHINESE_LESSONS : ENGLISH_LESSONS;
  const levels = isZh ? CHINESE_STAGES : ENGLISH_LEVELS;

  const [activeLevel, setActiveLevel] = useState<string>('ALL');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const filteredLessons = useMemo(() => {
    if (activeLevel === 'ALL') return lessons;
    return lessons.filter((l) => l.level === activeLevel);
  }, [lessons, activeLevel]);

  const selectedLesson = useMemo(
    () => lessons.find((l) => l.id === selectedLessonId) || null,
    [lessons, selectedLessonId]
  );

  const completedCount = lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const overallPct = Math.round((completedCount / lessons.length) * 100);

  const handleOpenLesson = (id: string) => {
    setSelectedLessonId(id);
    setAnswers({});
    setCheckedIds({});
  };

  const handleCheckAnswer = (exerciseId: string, correctAnswer: string, question: string, topic: string, explanationVi: string) => {
    const userAns = (answers[exerciseId] || '').trim();
    if (!userAns) {
      onNotify('info', 'Hãy chọn hoặc nhập câu trả lời trước khi kiểm tra.');
      return;
    }
    setCheckedIds((prev) => ({ ...prev, [exerciseId]: true }));
    const isCorrect = userAns.toLowerCase() === correctAnswer.trim().toLowerCase();
    if (!isCorrect) {
      onRecordMistake({
        source: 'lesson',
        language,
        topic,
        question,
        userAnswer: userAns,
        correctAnswer,
        explanationVi,
      });
    }
  };

  if (selectedLesson) {
    const isDone = completedLessonIds.includes(selectedLesson.id);
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedLessonId(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách bài học
        </button>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedLesson.level}
                {selectedLesson.hskTag ? ` · ${selectedLesson.hskTag}` : ''}
                {' · '}
                {selectedLesson.topic}
                {' · '}
                {selectedLesson.durationMinutes} phút
              </p>
              <h2 className={`mt-1 font-display text-2xl font-bold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                {selectedLesson.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selectedLesson.titleVi}</p>
            </div>
            <button
              type="button"
              onClick={() => onCompleteLesson(selectedLesson)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isDone
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-[#2563EB] text-white hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isDone ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
            </button>
          </div>

          <div className="mt-6 space-y-8">
            {/* 1. Learning Objectives */}
            <section>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                1. Mục tiêu bài học
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {selectedLesson.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </section>

            {/* 2. Explanation in Vietnamese */}
            <section>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                2. Giải thích dễ hiểu (Tiếng Việt)
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedLesson.explanationVi}
              </p>
              <ul className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                {selectedLesson.keyPoints.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    • {pt}
                  </li>
                ))}
              </ul>
            </section>

            {/* 3. Vocabulary */}
            <section>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                3. Từ vựng trọng tâm
              </h3>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Từ / Chữ Hán</th>
                      <th className="px-4 py-3 font-medium">{isZh ? 'Pinyin' : 'IPA'}</th>
                      <th className="px-4 py-3 font-medium">Nghĩa tiếng Việt</th>
                      <th className="px-4 py-3 text-right font-medium">Nghe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedLesson.vocabulary.map((v) => (
                      <tr key={v.word} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className={`px-4 py-3 font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh text-base' : ''}`}>
                          {v.word}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                          {v.pronunciation}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{v.meaningVi}</td>
                        <td className="px-4 py-3 text-right">
                          <AudioButton
                            text={v.word}
                            language={language}
                            rate={audioRate}
                            compact
                            onError={(msg) => onNotify('error', msg)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. Examples */}
            <section>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                4. Ví dụ thực tế
              </h3>
              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {selectedLesson.examples.map((ex) => (
                  <div key={ex.sentence} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <p className={`text-sm font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh text-base' : ''}`}>
                        {ex.sentence}
                      </p>
                      {ex.pronunciation && (
                        <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                          {ex.pronunciation}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{ex.translationVi}</p>
                    </div>
                    <AudioButton
                      text={ex.sentence}
                      language={language}
                      rate={audioRate}
                      onError={(msg) => onNotify('error', msg)}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Interactive Exercises */}
            <section>
              <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
                5. Bài tập thực hành nhanh
              </h3>
              <div className="mt-3 space-y-4">
                {selectedLesson.exercises.map((ex, idx) => {
                  const checked = checkedIds[ex.id];
                  const userVal = (answers[ex.id] || '').trim();
                  const isCorrect = userVal.toLowerCase() === ex.correctAnswer.trim().toLowerCase();

                  return (
                    <div key={ex.id} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                      <p className="text-sm font-medium text-[#0F1E36] dark:text-white">
                        Câu {idx + 1}: {ex.question}
                      </p>

                      {ex.type === 'multiple_choice' && ex.options ? (
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {ex.options.map((opt) => {
                            const selected = answers[ex.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setAnswers((prev) => ({ ...prev, [ex.id]: opt }));
                                  setCheckedIds((prev) => ({ ...prev, [ex.id]: false }));
                                }}
                                className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                                  selected
                                    ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={answers[ex.id] || ''}
                          onChange={(e) => {
                            setAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }));
                            setCheckedIds((prev) => ({ ...prev, [ex.id]: false }));
                          }}
                          placeholder="Nhập câu trả lời của bạn..."
                          className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleCheckAnswer(
                              ex.id,
                              ex.correctAnswer,
                              ex.question,
                              selectedLesson.topic,
                              ex.explanationVi
                            )
                          }
                          className="rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB] dark:hover:bg-blue-700"
                        >
                          Kiểm tra đáp án
                        </button>
                      </div>

                      {checked && (
                        <div
                          className={`mt-3 rounded-lg p-3.5 text-sm ${
                            isCorrect
                              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                          }`}
                        >
                          <p className="font-semibold">
                            {isCorrect ? 'Chính xác!' : `Chưa đúng. Đáp án đúng: ${ex.correctAnswer}`}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed opacity-90">{ex.explanationVi}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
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
            {isZh ? 'Lộ trình Tiếng Trung Phổ thông (Mandarin)' : 'Lộ trình Tiếng Anh từ A0 đến TOEIC'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isZh ? CHINESE_CURRICULUM_META.standard : 'Bắt đầu từ số 0 · Phát âm, IPA, Ngữ pháp & TOEIC Foundation/Practice'}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
            {completedCount}/{lessons.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Hoàn thành {overallPct}%
          </p>
        </div>
      </div>

      {isZh && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-[#0F1E36] dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-cyan-400" />
          <p className="leading-relaxed">{CHINESE_CURRICULUM_META.noteVi}</p>
        </div>
      )}

      {/* 12-Module Roadmap Strip (E01-E12 / Z01-Z12) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#0F1E36] dark:text-white">
              Bản đồ 12 mô-đun ({isZh ? 'Z01–Z12' : 'E01–E12'})
            </h3>
            <p className="text-xs text-slate-500 dark:text-sky-200/70">
              Trạng thái: Bản nháp mẫu · Mô-đun {isZh ? 'Z05' : 'E05'} đã mở hành trình đầy đủ 5 chặng.
            </p>
          </div>
          {onOpenFlagship && (
            <button
              type="button"
              onClick={() => onOpenFlagship(isZh ? 'Z05' : 'E05')}
              className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white dark:bg-sky-500 dark:text-[#020B18]"
            >
              Mở ngay {isZh ? 'Z05 · 我要一杯茶' : 'E05 · A coffee to go'}
            </button>
          )}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(isZh ? CHINESE_12_MODULES : ENGLISH_12_MODULES).map((m) => (
            <div
              key={m.code}
              className={`rounded-xl border p-3 text-xs ${
                m.hasFullJourney
                  ? 'border-sky-400/60 bg-sky-50/80 dark:border-sky-300/50 dark:bg-sky-500/15'
                  : 'border-slate-100 bg-slate-50/60 dark:border-sky-300/15 dark:bg-sky-950/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{m.code}</span>
                <span className="text-[10px] text-slate-500 dark:text-sky-200/65">
                  {m.hasFullJourney ? 'Đầy đủ 5 chặng' : 'Bản nháp mẫu'}
                </span>
              </div>
              <p className="mt-1 font-semibold text-[#0F1E36] dark:text-white">{m.taskVi}</p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-sky-100/75">{m.grammarVi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Level / Stage Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800/70">
        <button
          type="button"
          onClick={() => setActiveLevel('ALL')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            activeLevel === 'ALL'
              ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
              : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          Tất cả ({lessons.length})
        </button>
        {levels.map((lvl) => {
          const count = lessons.filter((l) => l.level === lvl).length;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setActiveLevel(lvl)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                activeLevel === lvl
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {lvl} ({count})
            </button>
          );
        })}
      </div>

      {/* Lesson Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredLessons.map((lesson) => {
          const done = completedLessonIds.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => handleOpenLesson(lesson.id)}
              className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#2563EB] dark:border-slate-800 dark:bg-[#101C2E] dark:hover:border-blue-500"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lesson.level}
                  {lesson.hskTag ? ` · ${lesson.hskTag}` : ''}
                  {' · '}
                  {lesson.durationMinutes} phút
                </p>
                <h3 className={`mt-1.5 font-display text-base font-semibold text-[#0F1E36] dark:text-white ${isZh ? 'font-zh' : ''}`}>
                  {lesson.title}
                </h3>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{lesson.titleVi}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {done ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Đã hoàn thành
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Circle className="h-3.5 w-3.5" />
                      Chưa học
                    </span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {lesson.exercises.length} bài tập
                  </span>
                </div>
              </div>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
