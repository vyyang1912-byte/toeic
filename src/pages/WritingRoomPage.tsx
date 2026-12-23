import { useState } from 'react';
import { Save, Sparkles, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Language, WritingEntry, WritingFeedbackResult } from '../types';
import { WRITING_EXERCISES } from '../data/practiceData';
import { countWords, formatShortDate } from '../utils/format';

interface WritingRoomPageProps {
  writingEntries: WritingEntry[];
  englishLevel: string;
  chineseLevel: string;
  aiAvailable: boolean | null;
  aiReason: string | null;
  onSaveEntry: (entry: Omit<WritingEntry, 'id' | 'updatedAt'>) => void;
  onDeleteEntry: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const MODE_LABELS: Record<string, string> = {
  all: 'Tất cả',
  sentence: 'Write a sentence',
  vi_to_en: 'Vietnamese → English',
  vi_to_zh: 'Vietnamese → Chinese',
  paragraph: 'Short paragraph',
  journal: 'Daily journal',
  email: 'Email',
  picture_description: 'Picture description',
  toeic_writing: 'TOEIC Writing',
};

export function WritingRoomPage({
  writingEntries,
  englishLevel,
  chineseLevel,
  aiAvailable,
  aiReason,
  onSaveEntry,
  onDeleteEntry,
  onNotify,
}: WritingRoomPageProps) {
  const [selectedId, setSelectedId] = useState(WRITING_EXERCISES[0].id);
  const [modeFilter, setModeFilter] = useState('all');
  const [content, setContent] = useState('');
  const [showModel, setShowModel] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<WritingFeedbackResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const filtered = WRITING_EXERCISES.filter((ex) => modeFilter === 'all' || ex.mode === modeFilter);
  const active = WRITING_EXERCISES.find((e) => e.id === selectedId) || filtered[0] || WRITING_EXERCISES[0];
  const wordCount = countWords(content, active.language);

  const handleSelectExercise = (id: string) => {
    setSelectedId(id);
    setContent('');
    setShowModel(false);
    setAiFeedback(null);
    setAiError(null);
  };

  const handleSave = (isDraft: boolean) => {
    if (!content.trim()) {
      onNotify('info', 'Hãy viết nội dung trước khi lưu.');
      return;
    }
    onSaveEntry({
      exerciseId: active.id,
      title: active.title,
      language: active.language,
      mode: active.mode,
      content: content.trim(),
      wordCount,
      isDraft,
      aiFeedback: aiFeedback || undefined,
    });
    onNotify('success', isDraft ? 'Đã lưu bản nháp vào lịch sử.' : 'Đã lưu bài viết hoàn chỉnh.');
  };

  const handleRequestAiFeedback = async () => {
    if (!content.trim()) {
      onNotify('info', 'Hãy nhập bài viết trước khi gửi chấm bằng AI.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/writing-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: content.trim(),
          language: active.language,
          prompt: `${active.title}: ${active.promptVi}${active.sourceVi ? ` | Câu gốc: ${active.sourceVi}` : ''}`,
          level: active.language === 'chinese' ? chineseLevel : englishLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || 'Không thể lấy phản hồi AI.');
      } else {
        setAiFeedback(data.feedback as WritingFeedbackResult);
        onSaveEntry({
          exerciseId: active.id,
          title: active.title,
          language: active.language,
          mode: active.mode,
          content: content.trim(),
          wordCount,
          isDraft: false,
          aiFeedback: data.feedback as WritingFeedbackResult,
        });
        onNotify('success', 'Đã nhận phản hồi AI và lưu vào lịch sử viết.');
      }
    } catch {
      setAiError('Không thể kết nối máy chủ AI lúc này.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Phòng Luyện Viết (Writing Room)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Luyện viết câu, dịch Việt-Anh/Trung, nhật ký, email, mô tả ảnh và TOEIC Writing. Lưu nháp cục bộ không cần API key.
          </p>
        </div>
        <select
          aria-label="Lọc dạng bài viết"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          {Object.entries(MODE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-1">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExercise(ex.id)}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                active.id === ex.id
                  ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#101C2E]'
              }`}
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {ex.language === 'chinese' ? 'Chinese' : 'English'} · {MODE_LABELS[ex.mode]} · {ex.level}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F1E36] dark:text-white">{ex.title}</p>
            </button>
          ))}
        </div>

        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] lg:col-span-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {active.language === 'chinese' ? 'Chinese (HSK 3.0)' : 'English'} · {MODE_LABELS[active.mode]} · {active.level}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#0F1E36] dark:text-white">
              {active.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{active.promptVi}</p>
            {active.sourceVi && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm font-medium text-[#0F1E36] dark:bg-slate-800/60 dark:text-white">
                {active.sourceVi}
              </div>
            )}
          </div>

          {active.imageUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800">
              <img src={active.imageUrl} alt={active.title} referrerPolicy="no-referrer" className="h-56 w-full object-cover" />
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Hướng dẫn ngữ pháp & từ vựng</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
              {active.guidanceVi.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>Trình soạn thảo</span>
              <span>
                {wordCount} {active.language === 'chinese' ? 'ký tự' : 'từ'} (gợi ý ≥ {active.minWords})
              </span>
            </div>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                active.language === 'chinese'
                  ? 'Nhập câu hoặc đoạn tiếng Trung Giản thể tại đây...'
                  : 'Write your English response here...'
              }
              className={`w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white ${
                active.language === 'chinese' ? 'font-zh text-base' : ''
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Save className="h-3.5 w-3.5" />
              Lưu bản nháp
            </button>
            <button
              type="button"
              onClick={() => setShowModel((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {showModel ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showModel ? 'Ẩn đáp án mẫu' : 'Xem đáp án mẫu'}
            </button>
            <button
              type="button"
              onClick={handleRequestAiFeedback}
              disabled={aiLoading || aiAvailable === false}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Đang chấm bài...' : 'Gửi AI chữa bài'}
            </button>
          </div>

          {aiAvailable === false && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {aiReason || 'Chức năng AI chữa bài chưa được cấu hình. Bạn vẫn có thể lưu bài và đối chiếu với đáp án mẫu.'}
            </p>
          )}

          {showModel && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Đáp án mẫu tham khảo</p>
              <p className={`mt-1 whitespace-pre-wrap font-medium text-[#0F1E36] dark:text-white ${active.language === 'chinese' ? 'font-zh' : ''}`}>
                {active.modelAnswer}
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{active.modelTranslationVi}</p>
            </div>
          )}

          {aiError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
              {aiError}
            </div>
          )}

          {aiFeedback && (
            <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/60 p-5 text-sm dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                  Phân tích chi tiết từ AI
                </h4>
                <span className="text-xs font-medium text-[#2563EB] dark:text-cyan-400">
                  Ước lượng: {aiFeedback.estimatedLevel}
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                <p><strong>1. Câu gốc:</strong> {aiFeedback.original}</p>
                <p><strong>2. Câu đã sửa:</strong> {aiFeedback.corrected}</p>
                <p><strong>3. Giải thích (Tiếng Việt):</strong> {aiFeedback.explanationVi}</p>
                <div>
                  <strong>4. Lỗi ngữ pháp:</strong>
                  {aiFeedback.grammarMistakes.length === 0 ? (
                    <span> Không phát hiện lỗi ngữ pháp đáng kể.</span>
                  ) : (
                    <ul className="mt-1 list-disc pl-5">
                      {aiFeedback.grammarMistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <strong>5. Gợi ý từ vựng:</strong>
                  <ul className="mt-1 list-disc pl-5">
                    {aiFeedback.vocabularySuggestions.map((v) => (
                      <li key={v}>{v}</li>
                    ))}
                  </ul>
                </div>
                <p><strong>6. Phiên bản tự nhiên hơn:</strong> {aiFeedback.naturalVersion}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Writing History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
        <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
          Lịch sử bài viết & bản nháp ({writingEntries.length})
        </h3>
        {writingEntries.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Chưa có bài viết nào được lưu.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {writingEntries.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {entry.language === 'chinese' ? 'Chinese' : 'English'} · {formatShortDate(entry.updatedAt)} · {entry.wordCount} từ/chữ · {entry.isDraft ? 'Bản nháp' : 'Đã lưu'}
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F1E36] dark:text-white">{entry.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{entry.content}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (entry.exerciseId) setSelectedId(entry.exerciseId);
                      setContent(entry.content);
                      setAiFeedback(entry.aiFeedback || null);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    Mở lại
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label="Xóa bài viết"
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
