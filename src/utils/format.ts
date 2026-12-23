export function formatStudyDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 phút';
  if (totalMinutes < 60) return `${Math.round(totalMinutes)} phút`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (mins === 0) return `${hours} giờ`;
  return `${hours}g ${mins}p`;
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDateVi(date: Date = new Date()): string {
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function countWords(text: string, language: 'english' | 'chinese'): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (language === 'chinese') {
    const hanMatches = trimmed.match(/[\u4e00-\u9fff]/g);
    return hanMatches ? hanMatches.length : trimmed.length;
  }
  return trimmed.split(/\s+/).filter(Boolean).length;
}
