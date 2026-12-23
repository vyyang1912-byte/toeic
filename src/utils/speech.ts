export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  language: 'english' | 'chinese',
  options?: { rate?: number; onEnd?: () => void; onError?: (msg: string) => void }
): boolean {
  if (!isSpeechSynthesisSupported()) {
    options?.onError?.('Trình duyệt của bạn không hỗ trợ đọc văn bản tự động (Text-to-Speech).');
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = language === 'chinese' ? 'zh-CN' : 'en-US';
    utterance.lang = targetLang;
    utterance.rate = options?.rate ?? (language === 'chinese' ? 0.85 : 0.92);

    const voices = window.speechSynthesis.getVoices();
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
    const prefixMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(language === 'chinese' ? 'zh' : 'en')
    );
    if (exactMatch) {
      utterance.voice = exactMatch;
    } else if (prefixMatch) {
      utterance.voice = prefixMatch;
    }

    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onError?.('Không thể phát âm thanh lúc này. Hãy thử lại.');

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onError?.('Trình duyệt gặp lỗi khi phát âm thanh.');
    return false;
  }
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
  resultIndex: number;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function createSpeechRecognition(language: 'english' | 'chinese'): SpeechRecognitionInstanceLike | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = language === 'chinese' ? 'zh-CN' : 'en-US';
  rec.continuous = true;
  rec.interimResults = true;
  return rec;
}
