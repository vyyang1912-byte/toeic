import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Info, Send, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { SPEAKING_EXERCISES } from '../data/practiceData';
import { AudioButton } from '../components/AudioButton';
import {
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  SpeechRecognitionInstanceLike,
} from '../utils/speech';

interface SpeakingRoomPageProps {
  audioRate: number;
  englishLevel: string;
  chineseLevel: string;
  aiAvailable: boolean | null;
  aiReason: string | null;
  onLogSpeaking: (language: Language, title: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const MODE_LABELS: Record<string, string> = {
  all: 'Tất cả',
  listen_repeat: 'Listen & Repeat',
  pronunciation: 'Pronunciation',
  shadowing: 'Shadowing',
  daily_conversation: 'Daily Conversation',
  roleplay: 'Roleplay',
  picture_description: 'Picture Description',
  free_speaking: 'Free Speaking',
  toeic_speaking: 'TOEIC Speaking',
};

export function SpeakingRoomPage({
  audioRate,
  englishLevel,
  chineseLevel,
  aiAvailable,
  aiReason,
  onLogSpeaking,
  onNotify,
}: SpeakingRoomPageProps) {
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(SPEAKING_EXERCISES[0].id);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recError, setRecError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const recognitionSupported = isSpeechRecognitionSupported();

  const filtered = SPEAKING_EXERCISES.filter((ex) => {
    if (langFilter !== 'all' && ex.language !== langFilter) return false;
    if (modeFilter !== 'all' && ex.mode !== modeFilter) return false;
    return true;
  });

  const active = SPEAKING_EXERCISES.find((e) => e.id === selectedId) || filtered[0] || SPEAKING_EXERCISES[0];

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors on unmount
      }
    };
  }, []);

  const handleSelectExercise = (id: string) => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    setSelectedId(id);
    setTranscript('');
    setRecError(null);
    setAiFeedback(null);
    setAiError(null);
  };

  const toggleRecording = () => {
    if (!recognitionSupported) {
      setRecError('Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói (Speech Recognition). Bạn vẫn có thể nghe mẫu, nói to theo và tự gõ lại câu mình nói bên dưới để nhận gợi ý hội thoại.');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    setRecError(null);
    const rec = createSpeechRecognition(active.language);
    if (!rec) return;

    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + ' ';
      }
      setTranscript(combined.trim());
    };
    rec.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed') {
        setRecError('Quyền sử dụng micro chưa được cấp. Vui lòng bật quyền micro trên trình duyệt hoặc nhập nội dung thủ công.');
      } else {
        setRecError(`Không thể ghi âm (${event.error}). Bạn có thể nhập thủ công để luyện hội thoại.`);
      }
    };
    rec.onend = () => {
      setListening(false);
    };

    try {
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setRecError('Không thể khởi động micro lúc này.');
    }
  };

  const handleAskAiFeedback = async () => {
    if (!transcript.trim()) {
      onNotify('info', 'Hãy ghi âm hoặc nhập câu bạn muốn luyện nói trước.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/speaking-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: transcript.trim(),
          scenario: active.title,
          language: active.language,
          level: active.language === 'chinese' ? chineseLevel : englishLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || 'Không thể lấy phản hồi AI lúc này.');
      } else {
        setAiFeedback(data.reply);
        onLogSpeaking(active.language, `Luyện nói: ${active.title}`);
      }
    } catch {
      setAiError('Không thể kết nối máy chủ AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Phòng Luyện Nói (Speaking Room)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Nghe mẫu chuẩn bằng Text-to-Speech, luyện nói theo tình huống thực tế và nhận gợi ý diễn đạt từ AI khi khả dụng.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Lọc ngôn ngữ luyện nói"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as 'all' | Language)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">Tất cả ngôn ngữ</option>
            <option value="english">English</option>
            <option value="chinese">Chinese</option>
          </select>
          <select
            aria-label="Lọc chế độ luyện nói"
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
      </div>

      {/* Honest limitation banner */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-cyan-400" />
        <p>
          Lưu ý trung thực: Công cụ nhận diện giọng nói chỉ chuyển lời nói thành văn bản (speech-to-text) để bạn tự đối chiếu nội dung và từ vựng. Hệ thống <strong>không chấm điểm độ chuẩn xác phát âm/âm sắc</strong> chỉ dựa trên văn bản chép lời.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Exercise List */}
        <div className="space-y-2 lg:col-span-1">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExercise(ex.id)}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                active.id === ex.id
                  ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#101C2E] dark:hover:border-slate-700'
              }`}
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {ex.language === 'chinese' ? 'Chinese' : 'English'} · {MODE_LABELS[ex.mode]} · {ex.level}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F1E36] dark:text-white">{ex.title}</p>
            </button>
          ))}
        </div>

        {/* Active Stage */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] lg:col-span-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {active.language === 'chinese' ? 'Chinese (HSK 3.0)' : 'English'} · {MODE_LABELS[active.mode]} · {active.level}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#0F1E36] dark:text-white">
              {active.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{active.promptVi}</p>
          </div>

          {active.imageUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <img
                src={active.imageUrl}
                alt={active.title}
                referrerPolicy="no-referrer"
                className="h-60 w-full object-cover"
              />
            </div>
          )}

          {active.targetText && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className={`text-base font-semibold text-[#0F1E36] dark:text-white ${active.language === 'chinese' ? 'font-zh text-lg' : ''}`}>
                    {active.targetText}
                  </p>
                  {active.pronunciation && (
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{active.pronunciation}</p>
                  )}
                  {active.translationVi && (
                    <p className="text-sm text-slate-600 dark:text-slate-300">{active.translationVi}</p>
                  )}
                </div>
                <AudioButton
                  text={active.targetText}
                  language={active.language}
                  rate={audioRate}
                  label="Nghe mẫu"
                  onError={(m) => onNotify('error', m)}
                />
              </div>
            </div>
          )}

          {active.dialogueLines && (
            <div className="space-y-2.5">
              {active.dialogueLines.map((line, idx) => (
                <div
                  key={`${line.speaker}-${idx}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB] dark:text-cyan-400">{line.speaker}</p>
                    <p className={`mt-0.5 text-sm font-medium text-[#0F1E36] dark:text-white ${active.language === 'chinese' ? 'font-zh' : ''}`}>
                      {line.text}
                    </p>
                    {line.pronunciation && <p className="font-mono text-xs text-slate-500">{line.pronunciation}</p>}
                    <p className="text-xs text-slate-600 dark:text-slate-300">{line.translationVi}</p>
                  </div>
                  <AudioButton text={line.text} language={active.language} rate={audioRate} compact onError={(m) => onNotify('error', m)} />
                </div>
              ))}
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Gợi ý luyện tập</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
              {active.hints.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>

          {/* Recording & Transcript Area */}
          <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleRecording}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors ${
                  listening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#0F1E36] hover:bg-[#172B4D] dark:bg-[#2563EB]'
                }`}
              >
                {listening ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
                {listening ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogSpeaking(active.language, `Luyện nói: ${active.title}`);
                  onNotify('success', 'Đã ghi nhận phiên luyện nói (+5 phút).');
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Đánh dấu đã luyện
              </button>
            </div>

            {!recognitionSupported && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Trình duyệt này không hỗ trợ Web Speech Recognition. Bạn vẫn có thể nghe mẫu, nói theo và gõ câu vào ô bên dưới.
              </p>
            )}
            {recError && <p className="text-xs text-rose-600 dark:text-rose-400">{recError}</p>}

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Bản chép lời / Câu bạn muốn thực hành
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Văn bản nhận diện từ micro sẽ hiện ở đây, hoặc bạn có thể tự gõ câu tiếng Anh / tiếng Trung..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {aiAvailable === false
                  ? aiReason || 'Phản hồi AI tạm thời chưa được cấu hình.'
                  : 'Tùy chọn: Nhận phản hồi hội thoại & gợi ý diễn đạt từ AI (chỉ dựa trên văn bản).'}
              </p>
              <button
                type="button"
                onClick={handleAskAiFeedback}
                disabled={aiLoading || aiAvailable === false}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C6DF2] px-4 py-2 text-xs font-medium text-white hover:bg-indigo-600 disabled:opacity-50"
              >
                {aiLoading ? <Sparkles className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                {aiLoading ? 'Đang phân tích...' : 'Nhận phản hồi AI'}
              </button>
            </div>

            {aiError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
                {aiError}
              </div>
            )}

            {aiFeedback && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-sm leading-relaxed text-[#0F1E36] whitespace-pre-wrap dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-slate-100">
                {aiFeedback}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
