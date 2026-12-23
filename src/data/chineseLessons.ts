import { Lesson } from '../types';

export const CHINESE_CURRICULUM_META = {
  standard: 'HSK 3.0 (Simplified Chinese & Standard Mandarin / 普通话)',
  noteVi:
    'Toàn bộ lộ trình tiếng Trung trong LINGO ZERO sử dụng chuẩn HSK 3.0 mới (giản thể & phổ thông chuẩn), KHÔNG trộn lẫn danh sách từ HSK 2.0 để tránh nhầm lẫn cấp độ.',
};

export const CHINESE_STAGES = [
  'Stage 1: Pinyin',
  'Stage 2: Characters',
  'Stage 3: Vocabulary',
  'Stage 4: Grammar',
  'Stage 5: Communication',
] as const;

export const CHINESE_LESSONS: Lesson[] = [
  // Stage 1: Pinyin
  {
    id: 'zh-s1-01',
    language: 'chinese',
    level: 'Stage 1: Pinyin',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Initials (Thanh mẫu)',
    title: '声母 — Pinyin Initials',
    titleVi: 'Thanh mẫu (Initials): b, p, m, f, d, t, n, l...',
    durationMinutes: 12,
    objectives: [
      'Nắm 21 thanh mẫu cơ bản trong tiếng Trung phổ thông.',
      'Phân biệt nhóm âm bật hơi (p, t, k, q, ch, c) và không bật hơi (b, d, g, j, zh, z).',
    ],
    explanationVi:
      'Thanh mẫu tương đương phụ âm đầu trong tiếng Việt. Điểm khác lớn nhất với người Việt là sự phân biệt giữa âm bật hơi và không bật hơi. Thử đặt một tờ giấy mỏng trước miệng: khi đọc p, t, k, q, giấy sẽ rung rõ vì có luồng hơi mạnh.',
    keyPoints: [
      'Nhóm không bật hơi vs bật hơi: b/p · d/t · g/k · j/q · zh/ch · z/c.',
      'Nhóm âm mặt lưỡi (j, q, x): đọc nhẹ, không uốn lưỡi.',
      'Nhóm âm đầu lưỡi sau (zh, ch, sh, r): uốn nhẹ đầu lưỡi lên vòm miệng trên.',
    ],
    vocabulary: [
      { word: '爸爸', pronunciation: 'bà ba', meaningVi: 'bố (không bật hơi)' },
      { word: '朋友', pronunciation: 'péng you', meaningVi: 'bạn bè (bật hơi p)' },
      { word: '大', pronunciation: 'dà', meaningVi: 'lớn (không bật hơi)' },
      { word: '他', pronunciation: 'tā', meaningVi: 'anh ấy (bật hơi t)' },
    ],
    examples: [
      { sentence: 'bà ba / péng you', pronunciation: 'bà ba / péng you', translationVi: 'bố (b không bật hơi) / bạn bè (p bật hơi mạnh).' },
    ],
    exercises: [
      {
        id: 'zh-s1-01-q1',
        type: 'multiple_choice',
        question: 'Cặp thanh mẫu nào là cặp "không bật hơi — bật hơi"?',
        options: ['b — p', 'm — f', 'n — l', 's — sh'],
        correctAnswer: 'b — p',
        explanationVi: 'b không bật hơi, p bật hơi mạnh (tương tự d/t, g/k, j/q, zh/ch, z/c).',
      },
    ],
  },
  {
    id: 'zh-s1-02',
    language: 'chinese',
    level: 'Stage 1: Pinyin',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Finals & Compound Finals',
    title: '韵母 — Single & Compound Finals',
    titleVi: 'Vận mẫu đơn và vận mẫu ghép (a, o, e, i, u, ü)',
    durationMinutes: 12,
    objectives: ['Đọc đúng 6 vận mẫu đơn đặc biệt là ü.', 'Phân biệt quy tắc bỏ dấu hai chấm của ü sau j, q, x.'],
    explanationVi:
      'Vận mẫu giống vần trong tiếng Việt. Lưu ý đặc biệt với nguyên âm ü: tròn môi như nói "u" nhưng giữ đầu lưỡi như nói "i". Khi ü đứng sau j, q, x hoặc y, ta bỏ hai chấm trên đầu viết thành u (ví dụ: 去 qù, 学习 xué xí).',
    keyPoints: [
      '6 vận mẫu đơn: a, o, e, i, u, ü.',
      'Vận mẫu ghép phổ biến: ai, ei, ao, ou, an, en, ang, eng, ong.',
      'Sau j, q, x: ju, qu, xu thực chất vẫn phát âm là ü.',
    ],
    vocabulary: [
      { word: '去', pronunciation: 'qù', meaningVi: 'đi (viết u nhưng đọc ü)' },
      { word: '女', pronunciation: 'nǚ', meaningVi: 'nữ (phải giữ hai chấm trên ü)' },
      { word: '好', pronunciation: 'hǎo', meaningVi: 'tốt' },
    ],
    examples: [
      { sentence: '我去学习。', pronunciation: 'Wǒ qù xuéxí.', translationVi: 'Tôi đi học.' },
    ],
    exercises: [
      {
        id: 'zh-s1-02-q1',
        type: 'multiple_choice',
        question: 'Trong từ "qù" (去 - đi), chữ "u" thực chất được phát âm như âm nào?',
        options: ['u thông thường', 'ü (tròn môi)', 'o', 'e'],
        correctAnswer: 'ü (tròn môi)',
        explanationVi: 'Khi ü đi sau j, q, x, người ta lược bỏ dấu hai chấm khi viết nhưng vẫn đọc là ü.',
      },
    ],
  },
  {
    id: 'zh-s1-03',
    language: 'chinese',
    level: 'Stage 1: Pinyin',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Four Tones & Tone Changes',
    title: '声调与变调 — 4 Tones, Neutral Tone & Sandhi',
    titleVi: 'Bốn thanh điệu, thanh nhẹ và quy tắc biến điệu',
    durationMinutes: 14,
    objectives: [
      'Đọc phân biệt rõ thanh 1, 2, 3, 4 và thanh nhẹ.',
      'Áp dụng biến điệu khi hai thanh 3 đi liền nhau và biến điệu của 不 (bù), 一 (yī).',
    ],
    explanationVi:
      'Tiếng Trung phổ thông có 4 thanh chính + 1 thanh nhẹ (không dấu). Nếu đổi thanh điệu, nghĩa sẽ đổi hoàn toàn! Quy tắc biến điệu bắt buộc nhớ: khi hai thanh 3 đi liền nhau (VD: 你好 nǐ hǎo), chữ đầu đổi thành thanh 2 (đọc gần giống ní hǎo).',
    keyPoints: [
      'Thanh 1 (ā): cao, đều · Thanh 2 (á): lên giống dấu sắc · Thanh 3 (ǎ): xuống thấp rồi lên · Thanh 4 (à): rơi dứt khoát.',
      'Biến điệu 不: đọc là bú khi đứng trước thanh 4 (VD: 不是 bú shì).',
      'Biến điệu 一: đọc là yí trước thanh 4 (一个 yí gè), đọc là yì trước thanh 1/2/3 (一杯 yì bēi).',
    ],
    vocabulary: [
      { word: '妈', pronunciation: 'mā', meaningVi: 'mẹ (thanh 1)' },
      { word: '马', pronunciation: 'mǎ', meaningVi: 'con ngựa (thanh 3)' },
      { word: '谢谢', pronunciation: 'xiè xie', meaningVi: 'cảm ơn (âm 2 đọc thanh nhẹ)' },
    ],
    examples: [
      { sentence: '你好！', pronunciation: 'nǐ hǎo (đọc: ní hǎo)', translationVi: 'Xin chào! (biến điệu 3+3 → 2+3).' },
      { sentence: '不是', pronunciation: 'bú shì', translationVi: 'Không phải (biến điệu của 不 trước thanh 4).' },
    ],
    exercises: [
      {
        id: 'zh-s1-03-q1',
        type: 'multiple_choice',
        question: 'Khi hai âm tiết mang thanh 3 đứng liền nhau (ví dụ 你好), ta phát âm thực tế thế nào?',
        options: ['Đọc cả hai thành thanh 1', 'Âm đầu đọc như thanh 2, âm sau thanh 3', 'Âm sau đọc thành thanh 4', 'Giữ nguyên không đổi'],
        correctAnswer: 'Âm đầu đọc như thanh 2, âm sau thanh 3',
        explanationVi: 'Đây là quy tắc biến điệu cơ bản nhất: 3 + 3 → 2 + 3 khi nói, nhưng khi viết Pinyin vẫn giữ nguyên dấu gốc.',
      },
    ],
  },

  // Stage 2: Characters
  {
    id: 'zh-s2-01',
    language: 'chinese',
    level: 'Stage 2: Characters',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Basic Strokes & Stroke Order',
    title: '基本笔画与笔顺 — Strokes & Rules',
    titleVi: 'Các nét cơ bản và quy tắc viết chữ Hán (bút thuận)',
    durationMinutes: 15,
    objectives: [
      'Nhớ 8 nét cơ bản của chữ Hán.',
      'Viết đúng thứ tự: ngang trước sổ sau, trên trước dưới sau, trái trước phải sau.',
    ],
    explanationVi:
      'Viết chữ Hán theo đúng quy tắc bút thuận giúp chữ cân đối và dễ nhớ mặt chữ hơn rất nhiều. Không cần tập vẽ từng nét ngẫu nhiên; chỉ cần thuộc 6 quy tắc cốt lõi là áp dụng được cho đa số chữ Hán.',
    keyPoints: [
      '8 nét cơ bản: 横 ngang (一), 竖 sổ (丨), 撇 phẩy (丿), 捺 mác (乀), 点 chấm (丶), 提 hất, 折 gập, 钩 móc.',
      'Quy tắc: Trên trước dưới sau · Trái trước phải sau · Ngang trước sổ sau · Phẩy trước mác sau · Ngoài trước trong sau · Vào trước đóng cửa sau (chữ 国).',
    ],
    vocabulary: [
      { word: '人', pronunciation: 'rén', meaningVi: 'người (phẩy trước, mác sau)' },
      { word: '十', pronunciation: 'shí', meaningVi: 'số mười (ngang trước, sổ sau)' },
      { word: '国', pronunciation: 'guó', meaningVi: 'đất nước (đóng nét đáy cuối cùng)' },
    ],
    examples: [
      { sentence: '一 二 三', pronunciation: 'yī · èr · sān', translationVi: 'Từ trên xuống dưới, đều là nét ngang.' },
    ],
    exercises: [
      {
        id: 'zh-s2-01-q1',
        type: 'multiple_choice',
        question: 'Khi viết chữ 十 (số 10), thứ tự nét đúng là gì?',
        options: ['Sổ trước, ngang sau', 'Ngang trước, sổ sau', 'Không quan trọng', 'Viết từ dưới lên'],
        correctAnswer: 'Ngang trước, sổ sau',
        explanationVi: 'Quy tắc bút thuận cơ bản: 先横后竖 (ngang trước, sổ sau).',
      },
    ],
  },
  {
    id: 'zh-s2-02',
    language: 'chinese',
    level: 'Stage 2: Characters',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Radicals & Structure',
    title: '部首 — Common Radicals',
    titleVi: 'Bộ thủ thông dụng và cấu trúc chữ Hán',
    durationMinutes: 14,
    objectives: ['Nhận diện 6 bộ thủ cực kỳ phổ biến để đoán nghĩa chữ mới.', 'Phân biệt cấu trúc trái-phải và trên-dưới.'],
    explanationVi:
      'Hơn 80% chữ Hán là chữ hình thanh (một phần gợi nghĩa là bộ thủ, một phần gợi âm). Học bộ thủ giúp bạn đọc và đoán nghĩa nhanh hơn gấp nhiều lần.',
    keyPoints: [
      '亻 (Nhân đứng): liên quan đến người — 你, 他, 们.',
      '氵 (Chấm thủy): liên quan đến nước — 河, 海, 洗.',
      '口 (Khẩu): liên quan đến miệng, nói, ăn — 吃, 喝, 叫.',
      '女 (Nữ): liên quan đến phụ nữ — 妈, 她, 好.',
      '木 (Mộc): liên quan đến cây cối/gỗ — 树, 林, 杯.',
    ],
    vocabulary: [
      { word: '喝', pronunciation: 'hē', meaningVi: 'uống (có bộ khẩu 口)' },
      { word: '河', pronunciation: 'hé', meaningVi: 'dòng sông (có bộ thủy 氵)' },
      { word: '杯', pronunciation: 'bēi', meaningVi: 'cái cốc (có bộ mộc 木)' },
    ],
    examples: [
      { sentence: '他喝水。', pronunciation: 'Tā hē shuǐ.', translationVi: 'Anh ấy (bộ nhân 他) uống (bộ khẩu 喝) nước.' },
    ],
    exercises: [
      {
        id: 'zh-s2-02-q1',
        type: 'multiple_choice',
        question: 'Bộ thủ 氵 (ba chấm thủy) thường gợi ý nghĩa liên quan đến điều gì?',
        options: ['Gỗ, cây cối', 'Nước, chất lỏng', 'Con người', 'Lời nói'],
        correctAnswer: 'Nước, chất lỏng',
        explanationVi: '氵 là biến thể của chữ 水 (nước), thường xuất hiện trong 河 (sông), 海 (biển), 洗 (rửa).',
      },
    ],
  },

  // Stage 3: Beginner Vocabulary
  {
    id: 'zh-s3-01',
    language: 'chinese',
    level: 'Stage 3: Vocabulary',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Greetings & Numbers',
    title: '问候与数字 — Greetings & Numbers 0–100',
    titleVi: 'Chào hỏi cơ bản và số đếm 0–100',
    durationMinutes: 12,
    objectives: ['Sử dụng thành thạo lời chào thông dụng.', 'Đếm và ghép số từ 0 đến 99.'],
    explanationVi: 'Hệ thống số đếm tiếng Trung rất logic: chỉ cần nhớ 1–10 (一 đến 十), sau đó ghép tự nhiên (11 = 十一, 20 = 二十, 25 = 二十五).',
    keyPoints: ['1–5: 一 yī, 二 èr, 三 sān, 四 sì, 五 wǔ.', '6–10: 六 liù, 七 qī, 八 bā, 九 jiǔ, 十 shí.'],
    vocabulary: [
      { word: '你好', pronunciation: 'nǐ hǎo', meaningVi: 'xin chào' },
      { word: '谢谢', pronunciation: 'xiè xie', meaningVi: 'cảm ơn' },
      { word: '对不起', pronunciation: 'duì bu qǐ', meaningVi: 'xin lỗi' },
    ],
    examples: [
      { sentence: '我有二十五块钱。', pronunciation: 'Wǒ yǒu èrshíwǔ kuài qián.', translationVi: 'Tôi có 25 tệ.' },
    ],
    exercises: [
      {
        id: 'zh-s3-01-q1',
        type: 'multiple_choice',
        question: 'Số 36 trong tiếng Trung viết là gì?',
        options: ['三六', '三十六', '六十三', '三百六'],
        correctAnswer: '三十六',
        explanationVi: '36 = 3 (三) mươi (十) 6 (六) → 三十六.',
      },
    ],
  },
  {
    id: 'zh-s3-02',
    language: 'chinese',
    level: 'Stage 3: Vocabulary',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Family, Food & Daily Life',
    title: '家庭、食物与日常 — Family, Food & Time',
    titleVi: 'Từ vựng Gia đình, Đồ ăn, Thời gian & Mua sắm',
    durationMinutes: 14,
    objectives: ['Gọi tên thành viên gia đình.', 'Nói tên đồ ăn/thức uống và hỏi giờ cơ bản.'],
    explanationVi: 'Trong HSK 3.0 Level 1, bạn sẽ xoay quanh những chủ đề quen thuộc nhất hằng ngày: gia đình, bữa ăn, thời gian và di chuyển.',
    keyPoints: ['Gia đình: 爸爸, 妈妈, 哥哥, 姐姐, 弟弟, 妹妹.', 'Thứ trong tuần: 星期一 (thứ 2) đến 星期日/天 (Chủ nhật).'],
    vocabulary: [
      { word: '米饭', pronunciation: 'mǐ fàn', meaningVi: 'cơm' },
      { word: '茶', pronunciation: 'chá', meaningVi: 'trà' },
      { word: '今天', pronunciation: 'jīn tiān', meaningVi: 'hôm nay' },
      { word: '买', pronunciation: 'mǎi', meaningVi: 'mua' },
    ],
    examples: [
      { sentence: '今天星期一，我买一杯茶。', pronunciation: 'Jīntiān xīngqīyī, wǒ mǎi yì bēi chá.', translationVi: 'Hôm nay là thứ Hai, tôi mua một ly trà.' },
    ],
    exercises: [
      {
        id: 'zh-s3-02-q1',
        type: 'multiple_choice',
        question: '星期三 (xīngqīsān) là thứ mấy trong tuần?',
        options: ['Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu'],
        correctAnswer: 'Thứ Tư',
        explanationVi: '星期一 là thứ Hai, 星期二 là thứ Ba, nên 星期三 là thứ Tư.',
      },
    ],
  },

  // Stage 4: Grammar
  {
    id: 'zh-s4-01',
    language: 'chinese',
    level: 'Stage 4: Grammar',
    hskTag: 'HSK 3.0 Level 1',
    topic: '是, 有, 在 & Questions',
    title: 'Core Verbs 是 / 有 / 在 & Question Words',
    titleVi: 'Cấu trúc 是, 有, 在, phủ định 不/没 và từ để hỏi',
    durationMinutes: 15,
    objectives: ['Phân biệt cách dùng 是, 有, 在.', 'Biết đặt câu hỏi với 吗, 呢, 什么, 谁, 哪.'],
    explanationVi: 'Đặt câu tiếng Trung cơ bản rất dễ: chủ ngữ + động từ + tân ngữ, KHÔNG cần chia thì phức tạp! Từ để hỏi đặt ngay đúng vị trí thông tin bạn muốn hỏi.',
    keyPoints: [
      '什么 (cái gì), 谁 (ai), 哪 (nào), 哪儿 (ở đâu).',
      'Phủ định: 不 (thói quen, hiện tại, tương lai, 是) · 没 (quá khứ và động từ 有).',
    ],
    vocabulary: [
      { word: '谁', pronunciation: 'shéi', meaningVi: 'ai' },
      { word: '什么', pronunciation: 'shén me', meaningVi: 'cái gì' },
      { word: '哪儿', pronunciation: 'nǎr', meaningVi: 'ở đâu' },
    ],
    examples: [
      { sentence: '他是谁？他是我的老师。', pronunciation: 'Tā shì shéi? Tā shì wǒ de lǎoshī.', translationVi: 'Anh ấy là ai? Anh ấy là giáo viên của tôi.' },
    ],
    exercises: [
      {
        id: 'zh-s4-01-q1',
        type: 'multiple_choice',
        question: 'Điền từ phù hợp: 你去 ___？ — 我去学校。',
        options: ['谁', '哪儿', '什么', '吗'],
        correctAnswer: '哪儿',
        explanationVi: 'Câu trả lời là địa điểm (学校 - trường học) nên hỏi bằng 哪儿 (ở đâu).',
      },
    ],
  },

  // Stage 5: Communication
  {
    id: 'zh-s5-01',
    language: 'chinese',
    level: 'Stage 5: Communication',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Self-Introduction & Ordering Food',
    title: 'Real-Life Beginner Conversations',
    titleVi: 'Hội thoại thực tế: Giới thiệu, gọi món, mua sắm & hỏi đường',
    durationMinutes: 16,
    objectives: ['Thực hiện được 4 tình huống giao tiếp căn bản nhất.', 'Dùng 请问 (xin hỏi) để mở lời lịch sự.'],
    explanationVi: 'Khi giao tiếp với người bản xứ, chỉ cần tự tin ghép các cụm ngắn và mở đầu lịch sự bằng 请问 (qǐngwèn). Hãy luyện nghe-nói to từng câu mẫu dưới đây.',
    keyPoints: [
      'Gọi món: 我想点… / 请给我一杯水。',
      'Mua sắm: 这个多少钱？ / 太贵了，便宜一点儿吧。',
      'Hỏi đường: 请问，地铁站在哪儿？',
    ],
    vocabulary: [
      { word: '请问', pronunciation: 'qǐng wèn', meaningVi: 'xin hỏi' },
      { word: '地铁站', pronunciation: 'dì tiě zhàn', meaningVi: 'ga tàu điện ngầm' },
      { word: '便宜', pronunciation: 'pián yi', meaningVi: 'rẻ' },
    ],
    examples: [
      { sentence: '请问，地铁站在哪儿？', pronunciation: 'Qǐngwèn, dìtiězhàn zài nǎr?', translationVi: 'Xin hỏi, ga tàu điện ngầm ở đâu ạ?' },
      { sentence: '这个杯子多少钱？', pronunciation: 'Zhège bēizi duōshao qián?', translationVi: 'Cái cốc này giá bao nhiêu tiền?' },
    ],
    exercises: [
      {
        id: 'zh-s5-01-q1',
        type: 'multiple_choice',
        question: 'Bạn muốn lịch sự hỏi "Nhà vệ sinh ở đâu ạ?", câu nào đúng nhất?',
        options: ['请问，洗手间在哪儿？', '洗手间多少钱？', '你是洗手间吗？', '我去洗手间买。'],
        correctAnswer: '请问，洗手间在哪儿？',
        explanationVi: 'Dùng "请问" để mở lời lịch sự và "在哪儿？" để hỏi vị trí.',
      },
    ],
  },
];
