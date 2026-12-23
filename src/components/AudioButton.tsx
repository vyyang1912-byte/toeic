import { useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { speakText, stopSpeaking } from '../utils/speech';

interface AudioButtonProps {
  text: string;
  language: 'english' | 'chinese';
  rate?: number;
  label?: string;
  compact?: boolean;
  onError?: (msg: string) => void;
}

export function AudioButton({ text, language, rate, label, compact = false, onError }: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const started = speakText(text, language, {
      rate,
      onEnd: () => setSpeaking(false),
      onError: (msg) => {
        setSpeaking(false);
        onError?.(msg);
      },
    });
    if (!started) setSpeaking(false);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={speaking ? 'Dừng phát âm' : 'Nghe phát âm'}
      aria-label={speaking ? 'Dừng phát âm' : `Nghe phát âm ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'h-8 w-8 p-0' : 'px-3 py-1.5 text-xs font-medium'
      } ${
        speaking
          ? 'border-[#2563EB] bg-[#2563EB] text-white'
          : 'border-slate-200 bg-white text-[#0F1E36] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
      }`}
    >
      {speaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      {!compact && <span>{label || (speaking ? 'Đang đọc' : 'Nghe')}</span>}
    </button>
  );
}
