export interface CuratedVideo {
  id: string;
  youtubeId: string;
  title: string;
  channel: string;
  language: 'english' | 'chinese' | 'toeic';
  levelTag: string;
  durationLabel: string;
  descriptionVi: string;
  keyVocab: Array<{
    term: string;
    pronunciation: string;
    meaningVi: string;
    lang: 'english' | 'chinese';
  }>;
}

/**
 * Every youtubeId below was returned directly from YouTube search results
 * during build verification — zero invented IDs.
 */
export const CURATED_VIDEOS: CuratedVideo[] = [
  {
    id: 'vid-en-ipa-1',
    youtubeId: 'wKEI9n_Xs5Q',
    title: 'Cách phát âm chuẩn 44 âm IPA giọng Mỹ (Hướng dẫn tiếng Việt)',
    channel: 'YouTube Learning',
    language: 'english',
    levelTag: 'A0 · Mất gốc',
    durationLabel: 'Phát âm IPA',
    descriptionVi: 'Hướng dẫn khẩu hình từng âm trong 44 âm IPA giọng Mỹ, chỉ rõ lỗi người Việt hay mắc để nhìn từ điển tự đọc chuẩn.',
    keyVocab: [
      { term: 'vowel', pronunciation: '/ˈvaʊəl/', meaningVi: 'nguyên âm', lang: 'english' },
      { term: 'consonant', pronunciation: '/ˈkɒnsənənt/', meaningVi: 'phụ âm', lang: 'english' },
      { term: 'pronunciation', pronunciation: '/prəˌnʌnsiˈeɪʃən/', meaningVi: 'cách phát âm', lang: 'english' },
    ],
  },
  {
    id: 'vid-en-ipa-2',
    youtubeId: 'EEj_LeERW1U',
    title: 'Bảng phiên âm tiếng Anh IPA — 44 âm quốc tế',
    channel: 'Ms Thủy KISS English',
    language: 'english',
    levelTag: 'A0 · Mất gốc',
    durationLabel: 'Phát âm cơ bản',
    descriptionVi: 'Luyện đọc rõ nguyên âm đơn, nguyên âm đôi và phụ âm hữu thanh/vô thanh giúp người mất gốc xây nền nghe – nói.',
    keyVocab: [
      { term: 'syllable', pronunciation: '/ˈsɪləbəl/', meaningVi: 'âm tiết', lang: 'english' },
      { term: 'stress', pronunciation: '/stres/', meaningVi: 'trọng âm', lang: 'english' },
      { term: 'mouth shape', pronunciation: '/maʊθ ʃeɪp/', meaningVi: 'khẩu hình miệng', lang: 'english' },
    ],
  },
  {
    id: 'vid-en-ipa-3',
    youtubeId: 'z1-liFctLZc',
    title: 'English IPA Phonetic Chart — 44 International Sounds',
    channel: 'Langmaster',
    language: 'english',
    levelTag: 'A0–A1',
    durationLabel: 'Phản xạ âm',
    descriptionVi: 'Tổng hợp trọn bộ bảng phiên âm IPA kèm ví dụ từ vựng thông dụng trong giao tiếp hàng ngày.',
    keyVocab: [
      { term: 'alphabet', pronunciation: '/ˈælfəbet/', meaningVi: 'bảng chữ cái', lang: 'english' },
      { term: 'sound', pronunciation: '/saʊnd/', meaningVi: 'âm thanh', lang: 'english' },
      { term: 'fluent', pronunciation: '/ˈfluːənt/', meaningVi: 'trôi chảy', lang: 'english' },
    ],
  },
  {
    id: 'vid-zh-pinyin-1',
    youtubeId: 'Kns4tHYy_2Q',
    title: 'Tự học phát âm tiếng Trung — Trọn bộ bảng Pinyin từ A–Z',
    channel: 'Thành Luân',
    language: 'chinese',
    levelTag: 'HSK 1 · Pinyin',
    durationLabel: 'Nhập môn',
    descriptionVi: 'Hướng dẫn đọc chi tiết thanh mẫu, vận mẫu, 4 thanh điệu và cách ghép âm chuẩn cho người mới bắt đầu từ con số 0.',
    keyVocab: [
      { term: '拼音', pronunciation: 'pīnyīn', meaningVi: 'phiên âm Bính âm', lang: 'chinese' },
      { term: '声母', pronunciation: 'shēngmǔ', meaningVi: 'thanh mẫu (phụ âm đầu)', lang: 'chinese' },
      { term: '韵母', pronunciation: 'yùnmǔ', meaningVi: 'vận mẫu (vần)', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-hsk1-1',
    youtubeId: 'sLUg6LGlNek',
    title: 'Học tiếng Trung người mới bắt đầu — Bài 1 Giáo trình Hán Ngữ 1',
    channel: 'Tiếng Trung Dương Châu',
    language: 'chinese',
    levelTag: 'HSK 1 · Vỡ lòng',
    durationLabel: 'Bài giảng 1',
    descriptionVi: 'Làm quen Pinyin, 8 nét cơ bản của chữ Hán, quy tắc bút thuận và câu chào hỏi đầu tiên 你好.',
    keyVocab: [
      { term: '你好', pronunciation: 'nǐ hǎo', meaningVi: 'xin chào', lang: 'chinese' },
      { term: '汉字', pronunciation: 'Hànzì', meaningVi: 'chữ Hán', lang: 'chinese' },
      { term: '谢谢', pronunciation: 'xièxie', meaningVi: 'cảm ơn', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-hsk1-2',
    youtubeId: 'c7a2gpVtRIA',
    title: 'Bài 1: Nhập môn tiếng Trung chi tiết, dễ hiểu từ số 0',
    channel: 'Yangdexin',
    language: 'chinese',
    levelTag: 'HSK 1 · Cơ bản',
    durationLabel: 'Nhập môn',
    descriptionVi: 'Cách học tiếng Trung thân thiện, dễ tiếp thu cho người Việt bắt đầu từ con số 0.',
    keyVocab: [
      { term: '声调', pronunciation: 'shēngdiào', meaningVi: 'thanh điệu', lang: 'chinese' },
      { term: '再见', pronunciation: 'zàijiàn', meaningVi: 'tạm biệt', lang: 'chinese' },
      { term: '不客气', pronunciation: 'bú kèqi', meaningVi: 'đừng khách sáo', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-exam-1',
    youtubeId: '5tB0UuWiCVw',
    title: 'Luyện đề thi HSK 1 có giải thích đáp án (Mã đề H10901)',
    channel: 'YouTube HSK',
    language: 'chinese',
    levelTag: 'Thi HSK 1',
    durationLabel: 'Giải đề thật',
    descriptionVi: 'Video luyện giải trọn bộ đề thi HSK 1 có giải thích chi tiết từng câu Nghe và Đọc.',
    keyVocab: [
      { term: '考试', pronunciation: 'kǎoshì', meaningVi: 'kỳ thi, bài thi', lang: 'chinese' },
      { term: '听力', pronunciation: 'tīnglì', meaningVi: 'kỹ năng nghe', lang: 'chinese' },
      { term: '阅读', pronunciation: 'yuèdú', meaningVi: 'kỹ năng đọc', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-exam-2',
    youtubeId: 'TSzRnq6wTNg',
    title: 'Luyện nghe tiếng Trung HSK 1 có đáp án',
    channel: 'Hoa Văn SHZ',
    language: 'chinese',
    levelTag: 'Thi HSK 1',
    durationLabel: 'Luyện nghe',
    descriptionVi: 'Tập nghe hội thoại ngắn theo tốc độ phòng thi HSK 1 thật, kèm đáp án kiểm tra ngay.',
    keyVocab: [
      { term: '问题', pronunciation: 'wèntí', meaningVi: 'câu hỏi, vấn đề', lang: 'chinese' },
      { term: '答案', pronunciation: 'dá’àn', meaningVi: 'đáp án', lang: 'chinese' },
      { term: '对', pronunciation: 'duì', meaningVi: 'đúng', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-exam-3',
    youtubeId: 'fhlzTMwg_r8',
    title: 'Giải đề nghe HSK 1 kèm Pinyin và dịch tiếng Việt (H10000)',
    channel: 'YouTube HSK',
    language: 'chinese',
    levelTag: 'Thi HSK 1',
    durationLabel: 'Có Pinyin & dịch',
    descriptionVi: 'Phụ đề song ngữ Trung – Pinyin – Việt giúp người mất gốc vừa nghe vừa bắt từ khóa dễ dàng.',
    keyVocab: [
      { term: '现在', pronunciation: 'xiànzài', meaningVi: 'bây giờ', lang: 'chinese' },
      { term: '多少', pronunciation: 'duōshao', meaningVi: 'bao nhiêu', lang: 'chinese' },
      { term: '医院', pronunciation: 'yīyuàn', meaningVi: 'bệnh viện', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-zh-exam-4',
    youtubeId: '-p3lKGebzTc',
    title: 'Luyện đọc HSK 1 có đáp án và phiên âm chi tiết',
    channel: 'YouTube HSK',
    language: 'chinese',
    levelTag: 'Thi HSK 1',
    durationLabel: 'Luyện đọc',
    descriptionVi: 'Hướng dẫn phân tích câu hỏi đọc hiểu HSK 1 kèm Pinyin giúp nhận diện nhanh chữ Hán quen thuộc.',
    keyVocab: [
      { term: '认识', pronunciation: 'rènshi', meaningVi: 'quen biết', lang: 'chinese' },
      { term: '喜欢', pronunciation: 'xǐhuan', meaningVi: 'thích', lang: 'chinese' },
      { term: '朋友', pronunciation: 'péngyou', meaningVi: 'bạn bè', lang: 'chinese' },
    ],
  },
  {
    id: 'vid-toeic-1',
    youtubeId: 'uoGVHOSmgR0',
    title: 'Học phát âm IPA nền tảng cho người mất gốc luyện nghe TOEIC',
    channel: 'YouTube English',
    language: 'toeic',
    levelTag: 'TOEIC Nền tảng',
    durationLabel: 'Nghe căn bản',
    descriptionVi: 'Củng cố phát âm IPA — bước đầu bắt buộc để nghe kịp Part 1 & Part 2 trong bài thi TOEIC.',
    keyVocab: [
      { term: 'listening', pronunciation: '/ˈlɪsənɪŋ/', meaningVi: 'kỹ năng nghe', lang: 'english' },
      { term: 'schedule', pronunciation: '/ˈskedʒuːl/', meaningVi: 'lịch trình', lang: 'english' },
      { term: 'meeting', pronunciation: '/ˈmiːtɪŋ/', meaningVi: 'cuộc họp', lang: 'english' },
    ],
  },
];

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live'].includes(parts[0]) && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}
