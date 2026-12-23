import { useRef, useState } from 'react';
import { Send, Trash2, AlertCircle, Bot } from 'lucide-react';
import { TutorMessage } from '../types';

interface AiTutorPageProps {
  messages: TutorMessage[];
  englishLevel: string;
  chineseLevel: string;
  aiAvailable: boolean | null;
  aiReason: string | null;
  onAppendMessages: (msgs: TutorMessage[]) => void;
  onClearHistory: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const SUGGESTED_PROMPTS = [
  'Giải thích sự khác nhau giữa am/is/are và do/does cho người mới A0.',
  'Tại sao tiếng Trung lại nói 我没有时间 thay vì 我不有时间?',
  'Đặt 5 câu giao tiếp đơn giản khi gọi món cà phê bằng tiếng Anh kèm IPA.',
  'Lập kế hoạch học 30 phút/ngày để học song song tiếng Anh A0 và HSK 3.0 Level 1.',
  'Giải thích quy tắc biến điệu của 你好 và 不是 trong tiếng Trung.',
];

export function AiTutorPage({
  messages,
  englishLevel,
  chineseLevel,
  aiAvailable,
  aiReason,
  onAppendMessages,
  onClearHistory,
  onNotify,
}: AiTutorPageProps) {
  const [targetLanguage, setTargetLanguage] = useState<'both' | 'english' | 'chinese'>('both');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendPrompt = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: TutorMessage = {
      id: `tm-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    const nextThread = [...messages, userMsg];
    onAppendMessages([userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextThread.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          targetLanguage,
          englishLevel,
          chineseLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Không thể kết nối AI Language Tutor lúc này.');
      } else {
        const assistantMsg: TutorMessage = {
          id: `tm-a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toISOString(),
        };
        onAppendMessages([assistantMsg]);
        window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    } catch {
      setError('Không thể liên hệ máy chủ AI. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            AI Language Tutor (English & Chinese)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Hỏi đáp bằng tiếng Việt theo trình độ của bạn: Anh {englishLevel} · Trung {chineseLevel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Chọn ngôn ngữ trọng tâm"
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value as 'both' | 'english' | 'chinese')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="both">Cả Anh & Trung</option>
            <option value="english">Chỉ Tiếng Anh</option>
            <option value="chinese">Chỉ Tiếng Trung (HSK 3.0)</option>
          </select>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onClearHistory();
                onNotify('info', 'Đã xóa lịch sử trò chuyện với gia sư.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa chat
            </button>
          )}
        </div>
      </div>

      {aiAvailable === false && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="leading-relaxed">
            {aiReason ||
              'AI Language Tutor hiện chưa sẵn sàng vì GEMINI_API_KEY chưa được cấu hình trên máy chủ. Mọi bài học, từ vựng, ngữ pháp, quiz và phòng TOEIC vẫn hoạt động hoàn chỉnh.'}
          </p>
        </div>
      )}

      <div className="flex min-h-[480px] flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101C2E]">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="py-8">
              <div className="mx-auto max-w-lg text-center">
                <Bot className="mx-auto h-10 w-10 text-[#2563EB] dark:text-cyan-400" />
                <h3 className="mt-3 font-display text-lg font-semibold text-[#0F1E36] dark:text-white">
                  Hỏi bất kỳ điều gì về Tiếng Anh & Tiếng Trung
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Chọn nhanh một câu hỏi gợi ý bên dưới hoặc tự gõ thắc mắc bằng tiếng Việt.
                </p>
              </div>
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled={aiAvailable === false || loading}
                    onClick={() => sendPrompt(p)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-[#2563EB] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                      : 'border border-slate-200 bg-slate-50 text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                Gia sư đang soạn câu trả lời...
              </div>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-2 border-t border-slate-200 p-4 dark:border-slate-800"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi bằng tiếng Việt (ngữ pháp, từ vựng, dịch câu, hội thoại)..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || aiAvailable === false}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
