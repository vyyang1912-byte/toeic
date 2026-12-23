import { useRef, useState } from 'react';
import { Download, ExternalLink, FileWarning, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { AppState, ChineseLevel, EnglishLevel, Language, UserSettings, VocabItem } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { exportStateAsJson } from '../utils/storage';
import { ENGLISH_LESSONS } from '../data/englishLessons';
import { CHINESE_LESSONS } from '../data/chineseLessons';
import { GRAMMAR_LESSONS } from '../data/grammarData';
import { TOEIC_PRACTICE_QUESTIONS } from '../data/toeicData';
import { HSK_QUESTIONS } from '../data/hskData';
import { CURATED_VIDEOS } from '../data/videosData';
import { FREE_RESOURCES } from '../data/resourcesData';
import { CHINESE_12_MODULES, ENGLISH_12_MODULES, SOURCE_INVENTORY } from '../data/curriculumMap';
import { getTodayKey } from '../utils/sm2';

interface SettingsPageProps {
  state: AppState;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onImportVocabBatch: (items: Array<Omit<VocabItem, 'id' | 'status' | 'repetitions' | 'intervalDays' | 'easeFactor' | 'nextReviewDate'>>) => { added: number; skipped: number };
  onResetAllData: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function SettingsPage({
  state,
  onUpdateSettings,
  onImportVocabBatch,
  onResetAllData,
  onNotify,
}: SettingsPageProps) {
  const { settings } = state;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [importSummary, setImportSummary] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const inventoryCounts = [
    { label: 'Bài học Tiếng Anh', value: ENGLISH_LESSONS.length },
    { label: 'Bài học Tiếng Trung', value: CHINESE_LESSONS.length },
    { label: 'Hành trình đầy đủ (Đợt 1)', value: 2 },
    { label: 'Thẻ từ vựng hiện có', value: state.vocab.length },
    { label: 'Chủ điểm ngữ pháp', value: GRAMMAR_LESSONS.length },
    { label: 'Câu mẫu TOEIC tự soạn', value: TOEIC_PRACTICE_QUESTIONS.length },
    { label: 'Câu mẫu HSK 1–3', value: HSK_QUESTIONS.length },
    { label: 'Video tuyển chọn', value: CURATED_VIDEOS.length + state.customVideos.length },
    { label: 'Tài nguyên ngoài Mục 07', value: FREE_RESOURCES.length },
  ];

  const handleExportGapReport = () => {
    const missingModulesEn = ENGLISH_12_MODULES.filter((m) => !m.hasFullJourney).map((m) => `${m.code}: ${m.taskVi}`);
    const missingModulesZh = CHINESE_12_MODULES.filter((m) => !m.hasFullJourney).map((m) => `${m.code}: ${m.taskVi}`);
    const report = {
      generatedAt: new Date().toISOString(),
      status: 'Đợt 1 — Bản nháp mẫu (chưa có giáo viên duyệt)',
      counts: inventoryCounts,
      pendingFullJourneys: {
        english: missingModulesEn,
        chinese: missingModulesZh,
      },
      unverifiedItems: [
        'HSK 3.0 (H4–H5): Chưa kiểm tra nội dung gói đề mẫu ZIP và demo thi trên máy.',
        'TOEIC (ETS): Chưa có bảng quy đổi điểm 10–990 chính thức; đề tự soạn lặp lại mẫu câu.',
        'WebXR / VR: Chưa thử nghiệm trực tiếp trên kính VR thật.',
        'Chấm nói/thanh điệu: Trình duyệt chỉ chuyển giọng thành văn bản, chưa chấm phát âm.',
      ],
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingo-zero-bao-cao-thieu-${getTodayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('success', 'Đã xuất báo cáo kiểm kê học liệu còn thiếu (JSON).');
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!Array.isArray(parsed)) {
        onNotify('error', 'Tệp JSON phải là một mảng danh sách từ vựng [...].');
        return;
      }
      const cleaned: Array<Omit<VocabItem, 'id' | 'status' | 'repetitions' | 'intervalDays' | 'easeFactor' | 'nextReviewDate'>> = [];
      for (const row of parsed) {
        if (!row || typeof row !== 'object') continue;
        const obj = row as Record<string, unknown>;
        const word = typeof obj.word === 'string' ? obj.word.trim() : '';
        const meaningVi = typeof obj.meaningVi === 'string' ? obj.meaningVi.trim() : '';
        if (!word || !meaningVi) continue;
        const language: Language = obj.language === 'chinese' ? 'chinese' : 'english';
        cleaned.push({
          language,
          word,
          pronunciation: typeof obj.pronunciation === 'string' ? obj.pronunciation : '',
          partOfSpeech: typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech : 'vocab',
          meaningVi,
          example: typeof obj.example === 'string' ? obj.example : '',
          exampleTranslationVi: typeof obj.exampleTranslationVi === 'string' ? obj.exampleTranslationVi : '',
          topic: typeof obj.topic === 'string' ? obj.topic : 'Nhập theo lô',
          level: typeof obj.level === 'string' ? obj.level : language === 'chinese' ? 'HSK 3.0 Level 1' : 'A0',
          isCustom: true,
        });
      }
      if (cleaned.length === 0) {
        onNotify('error', 'Không tìm thấy mục hợp lệ nào (cần tối thiểu trường word và meaningVi).');
        return;
      }
      const { added, skipped } = onImportVocabBatch(cleaned);
      setImportSummary(`Đã thêm ${added} từ mới · Bỏ qua ${skipped} từ trùng lặp.`);
      onNotify('success', `Nhập lô hoàn tất: +${added} từ mới, bỏ qua ${skipped} trùng.`);
    } catch {
      onNotify('error', 'Tệp JSON không hợp lệ hoặc bị lỗi định dạng.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
          Cài đặt học tập &amp; Trợ năng (Settings)
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/80">
          Mọi tùy chỉnh được lưu cục bộ trên trình duyệt — không cần tài khoản hay khóa API.
        </p>

        <div className="mt-6 space-y-6">
          {/* Learner Name */}
          <label className="block text-sm font-medium text-[#0F1E36] dark:text-white">
            Tên hiển thị của bạn
            <input
              type="text"
              value={settings.learnerName}
              onChange={(e) => onUpdateSettings({ learnerName: e.target.value })}
              className="mt-1.5 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/40 dark:text-white"
            />
          </label>

          {/* Theme */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-sky-300/15">
            <div>
              <p className="text-sm font-medium text-[#0F1E36] dark:text-white">Giao diện sáng / tối</p>
              <p className="text-xs text-slate-500 dark:text-sky-200/70">Chuyển đổi nhanh giữa Light Mode và Blue Ocean Dark Mode</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-sky-950/70">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium ${
                  settings.theme === 'light'
                    ? 'bg-white text-[#0F1E36] shadow-xs'
                    : 'text-slate-600 dark:text-sky-200/75'
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> Sáng
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium ${
                  settings.theme === 'dark'
                    ? 'bg-[#2563EB] text-white shadow-xs dark:bg-sky-500 dark:text-[#020B18]'
                    : 'text-slate-600 dark:text-sky-200/75'
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> Tối
              </button>
            </div>
          </div>

          {/* Reduced Motion Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-sky-300/15">
            <div>
              <p className="text-sm font-medium text-[#0F1E36] dark:text-white">Giảm chuyển động (Reduced Motion)</p>
              <p className="text-xs text-slate-500 dark:text-sky-200/70">Hạn chế hiệu ứng chuyển cảnh để dễ đọc và tiết kiệm pin hơn</p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                settings.reducedMotion
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100'
              }`}
            >
              {settings.reducedMotion ? 'Đang bật giảm chuyển động' : 'Đang tắt'}
            </button>
          </div>

          {/* Daily Goal */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-sky-300/15">
            <div>
              <p className="text-sm font-medium text-[#0F1E36] dark:text-white">Mục tiêu học mỗi ngày</p>
              <p className="text-xs text-slate-500 dark:text-sky-200/70">Số phút mục tiêu trên bảng Dashboard</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-sky-950/70">
              {([15, 30, 45, 60] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateSettings({ dailyGoalMinutes: m })}
                  className={`rounded-lg px-3 py-2 text-xs font-medium tabular-nums ${
                    settings.dailyGoalMinutes === m
                      ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-sky-500 dark:text-[#020B18]'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {m}p
                </button>
              ))}
            </div>
          </div>

          {/* Levels & Preferences */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 dark:border-sky-300/15 sm:grid-cols-2">
            <label className="text-sm font-medium text-[#0F1E36] dark:text-white">
              Trình độ Tiếng Anh
              <select
                value={settings.englishLevel}
                onChange={(e) => onUpdateSettings({ englishLevel: e.target.value as EnglishLevel })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/60 dark:text-white"
              >
                <option value="A0">A0: Absolute Beginner</option>
                <option value="A1">A1: Beginner</option>
                <option value="A2">A2: Elementary</option>
                <option value="TOEIC Foundation">TOEIC Foundation</option>
                <option value="TOEIC Practice">TOEIC Practice</option>
              </select>
            </label>

            <label className="text-sm font-medium text-[#0F1E36] dark:text-white">
              Trình độ Tiếng Trung (HSK 3.0)
              <select
                value={settings.chineseLevel}
                onChange={(e) => onUpdateSettings({ chineseLevel: e.target.value as ChineseLevel })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/60 dark:text-white"
              >
                <option value="HSK 3.0 Level 1">HSK 3.0 Level 1</option>
                <option value="HSK 3.0 Level 2">HSK 3.0 Level 2</option>
                <option value="HSK 3.0 Level 3">HSK 3.0 Level 3</option>
              </select>
            </label>

            <label className="text-sm font-medium text-[#0F1E36] dark:text-white">
              Ngôn ngữ giải thích
              <select
                value={settings.explanationLanguage}
                onChange={(e) => onUpdateSettings({ explanationLanguage: e.target.value as 'vi' | 'bilingual' })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F1E36] dark:border-sky-300/25 dark:bg-sky-950/60 dark:text-white"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="bilingual">Song ngữ (Việt + Anh/Trung)</option>
              </select>
            </label>

            <label className="text-sm font-medium text-[#0F1E36] dark:text-white">
              Tốc độ đọc audio ({settings.audioRate.toFixed(1)}x)
              <input
                type="range"
                min={0.6}
                max={1.2}
                step={0.1}
                value={settings.audioRate}
                onChange={(e) => onUpdateSettings({ audioRate: Number(e.target.value) })}
                className="mt-3 w-full accent-[#2563EB]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Data Audit, Batch Import & Missing Content Export */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
          Kiểm kê &amp; Quản trị học liệu (Trung thực dữ liệu)
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-sky-200/75">
          Số lượng học liệu thực tế đang có trong ứng dụng. Nhãn kiểm duyệt hiện tại: <strong>Bản nháp mẫu (chưa có giáo viên duyệt)</strong>.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {inventoryCounts.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-sky-300/15 dark:bg-sky-950/35"
            >
              <p className="font-display text-2xl font-bold text-[#0F1E36] dark:text-sky-200 tabular-nums">
                {item.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-sky-100/80">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJsonFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-300/40 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-[#0F1E36] hover:bg-sky-500/25 dark:text-sky-100"
          >
            <Upload className="h-4 w-4" />
            Nhập từ vựng theo lô (JSON, tự lọc trùng)
          </button>

          <button
            type="button"
            onClick={handleExportGapReport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100"
          >
            <FileWarning className="h-4 w-4" />
            Xuất báo cáo thiếu học liệu (JSON)
          </button>
        </div>
        {importSummary && (
          <p className="mt-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-300">{importSummary}</p>
        )}
      </div>

      {/* Section 07 Source Verification Audit Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
          Bảng kiểm kê nguồn &amp; giấy phép (Mục 07)
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-sky-200/75">
          Phân biệt rõ dữ kiện đã đối chiếu, đã kiểm tra giấy phép và mục chưa xác minh đầy đủ.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-sky-300/15 dark:text-sky-200/70">
              <tr>
                <th className="py-2 pr-3 font-medium">Mã</th>
                <th className="py-2 pr-3 font-medium">Nguồn tham chiếu</th>
                <th className="py-2 pr-3 font-medium">Trạng thái</th>
                <th className="py-2 font-medium">Ghi chú giấy phép &amp; phạm vi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-sky-300/10">
              {SOURCE_INVENTORY.map((src) => (
                <tr key={src.code}>
                  <td className="py-3 pr-3 font-mono font-semibold text-sky-700 dark:text-sky-300 whitespace-nowrap">
                    {src.code}
                  </td>
                  <td className="py-3 pr-3">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0F1E36] hover:underline dark:text-white"
                    >
                      {src.name}
                      <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                    <p className="text-[11px] text-slate-500 dark:text-sky-200/60">{src.group}</p>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        src.status === 'Chưa xác minh đầy đủ'
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      {src.status}
                    </span>
                  </td>
                  <td className="py-3 leading-relaxed text-slate-600 dark:text-sky-100/80">
                    {src.licenseNoteVi}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Personal Backup / Reset */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E]">
        <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
          Sao lưu &amp; Đặt lại tiến độ (localStorage)
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              exportStateAsJson(state);
              onNotify('success', 'Đã tải xuống file sao lưu JSON.');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-sky-300/25 dark:text-slate-100"
          >
            <Download className="h-4 w-4" />
            Xuất dữ liệu (JSON)
          </button>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <RotateCcw className="h-4 w-4" />
            Đặt lại toàn bộ tiến độ
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title="Đặt lại toàn bộ tiến độ?"
        description="Hành động này sẽ xóa toàn bộ bài học đã hoàn thành, lịch sử quiz, bài viết, sổ lỗi và đặt lại kho từ vựng về mặc định ban đầu."
        confirmLabel="Xác nhận đặt lại"
        danger
        onConfirm={() => {
          onResetAllData();
          setConfirmResetOpen(false);
          onNotify('info', 'Đã đặt lại dữ liệu về mặc định.');
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
