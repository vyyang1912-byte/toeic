import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, X } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data/curriculumMap';
import { AudioButton } from './AudioButton';
import { NavSection } from '../types';

interface PlacementModalProps {
  open: boolean;
  audioRate: number;
  onClose: () => void;
  onSelectDestination: (section: NavSection, flagshipCode?: 'E05' | 'Z05') => void;
}

export function PlacementModal({
  open,
  audioRate,
  onClose,
  onSelectDestination,
}: PlacementModalProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const answeredCount = Object.keys(answers).length;

  const computeStats = (lang: 'english' | 'chinese', skill?: 'listening_sound' | 'meaning_reading') => {
    const items = PLACEMENT_QUESTIONS.filter(
      (q) => q.language === lang && (!skill || q.skillGroup === skill)
    );
    const correct = items.filter((q) => answers[q.id] === q.correctIndex).length;
    return { correct, total: items.length };
  };

  const enListen = computeStats('english', 'listening_sound');
  const enRead = computeStats('english', 'meaning_reading');
  const enTotal = computeStats('english');

  const zhListen = computeStats('chinese', 'listening_sound');
  const zhRead = computeStats('chinese', 'meaning_reading');
  const zhTotal = computeStats('chinese');

  const recommendEn = enTotal.correct >= 4 ? 'E05 (Quán cà phê)' : 'E01 (Bắt đầu từ số 0)';
  const recommendZh = zhTotal.correct >= 4 ? 'Z05 (我要一杯茶)' : 'Z01 (Bắt đầu từ Pinyin)';

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020B18]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-sky-300/30 bg-white text-[#0F1E36] shadow-2xl dark:bg-[#041428] dark:text-sky-50">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-sky-300/15">
          <div>
            <h2 id="placement-title" className="font-display text-lg font-bold">
              Kiểm tra nhanh 10 câu (Anh & Trung)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-sky-200/70">
              Tách riêng nghe âm vs hiểu nghĩa · Luôn có nút “Chưa biết” · Bạn có thể tự chọn điểm xuất phát
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng kiểm tra nhanh"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-sky-200 dark:hover:bg-sky-900/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {!submitted ? (
            <>
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-slate-700 dark:border-sky-300/20 dark:bg-sky-950/50 dark:text-sky-100">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
                <span>
                  Đây là bài định hướng nội bộ giúp chọn bài đầu tiên phù hợp — <strong>không phải</strong> chứng nhận trình độ CEFR, TOEIC hay HSK.
                </span>
              </div>

              {PLACEMENT_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-sky-300/20 dark:bg-sky-950/25"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-300">
                      Câu {idx + 1}/10 · {q.language === 'english' ? 'English' : '中文'} ·{' '}
                      {q.skillGroup === 'listening_sound' ? 'Nghe âm' : 'Hiểu nghĩa / Đọc'}
                    </p>
                    {q.audioText && (
                      <AudioButton
                        text={q.audioText}
                        language={q.language}
                        rate={audioRate}
                        label="Nghe âm mẫu"
                      />
                    )}
                  </div>
                  <p className={`mt-2 text-sm font-semibold ${q.language === 'chinese' ? 'font-zh' : ''}`}>
                    {q.prompt}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className={`rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                          answers[q.id] === oi
                            ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] dark:border-sky-300 dark:bg-sky-500/25 dark:text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/15 dark:text-sky-100/85'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5 dark:border-sky-300/25 dark:bg-sky-950/35">
                  <p className="text-xs font-semibold text-sky-600 dark:text-sky-300">Tiếng Anh (5 câu)</p>
                  <p className="mt-1 font-display text-3xl font-bold tabular-nums">
                    {enTotal.correct}/{enTotal.total}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-sky-100/80 tabular-nums">
                    Nghe âm: {enListen.correct}/{enListen.total} · Hiểu nghĩa: {enRead.correct}/{enRead.total}
                  </p>
                  <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Gợi ý bắt đầu: {recommendEn}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-sky-300/25 dark:bg-sky-950/35">
                  <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-300">Tiếng Trung (5 câu)</p>
                  <p className="mt-1 font-display text-3xl font-bold tabular-nums">
                    {zhTotal.correct}/{zhTotal.total}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-sky-100/80 tabular-nums">
                    Nghe âm: {zhListen.correct}/{zhListen.total} · Hiểu nghĩa: {zhRead.correct}/{zhRead.total}
                  </p>
                  <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Gợi ý bắt đầu: {recommendZh}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 text-xs text-slate-600 dark:border-sky-300/20 dark:text-sky-100/80">
                <p className="font-semibold text-[#0F1E36] dark:text-white">
                  Ghi đè điểm xuất phát tự do (không ép theo kết quả trên):
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDestination('english');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 font-medium hover:border-[#2563EB] dark:border-sky-300/25"
                  >
                    English từ số 0 (A0) <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDestination('flagship', 'E05');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
                  >
                    Vào ngay E05 (Quán cà phê) <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDestination('chinese');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 font-medium hover:border-[#2563EB] dark:border-sky-300/25"
                  >
                    中文 từ Pinyin <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDestination('flagship', 'Z05');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 font-medium text-[#020B18]"
                  >
                    Vào ngay Z05 (我要一杯茶) <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-sky-200/70">
                  Xem lại gợi ý cho các câu chưa đúng:
                </p>
                {PLACEMENT_QUESTIONS.filter((q) => answers[q.id] !== q.correctIndex).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs dark:border-sky-300/15"
                  >
                    <p className="font-semibold">{q.prompt}</p>
                    <p className="mt-1 text-slate-600 dark:text-sky-200/80">{q.hintIfWrongVi}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-sky-300/15">
          {!submitted ? (
            <>
              <span className="text-xs text-slate-500 dark:text-sky-200/70 tabular-nums">
                Đã chọn {answeredCount}/10 câu (bạn có thể nộp bất kỳ lúc nào)
              </span>
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F1E36] px-5 py-2.5 text-sm font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Xem gợi ý điểm xuất phát
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-slate-600 hover:underline dark:text-sky-200"
              >
                Làm lại bài kiểm tra
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium dark:border-sky-300/25"
              >
                Đóng
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
