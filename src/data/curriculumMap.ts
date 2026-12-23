export type ReviewStatus = 'draft_sample' | 'reviewed' | 'verified';

export interface CurriculumModuleSpec {
  code: string;
  language: 'english' | 'chinese';
  taskVi: string;
  grammarVi: string;
  evidenceVi: string;
  hasFullJourney: boolean;
  reviewStatus: ReviewStatus;
}

export interface SourceAuditItem {
  code: string;
  group: 'HSK & Tiếng Trung' | 'Tiếng Anh & TOEIC' | 'Phương pháp, Âm thanh & VR';
  name: string;
  status: 'Đã đối chiếu' | 'Đã kiểm tra giấy phép' | 'Chưa xác minh đầy đủ';
  licenseNoteVi: string;
  url: string;
}

export interface PlacementQuestion {
  id: string;
  language: 'english' | 'chinese';
  skillGroup: 'listening_sound' | 'meaning_reading';
  audioText?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hintIfWrongVi: string;
}

export interface FlagshipLessonSpec {
  code: 'E05' | 'Z05';
  language: 'english' | 'chinese';
  title: string;
  subtitleVi: string;
  durationMinutes: number;
  canDoVi: string;
  vocab: Array<{
    term: string;
    pronunciation: string;
    meaningVi: string;
    noteVi: string;
  }>;
  grammarTitleVi: string;
  grammarNoteVi: string;
  stage1Rounds: Array<{
    audioText: string;
    promptVi: string;
    options: Array<{ label: string; sub: string; correct: boolean }>;
    explanationVi: string;
  }>;
  stage2Tokens: string[];
  stage2AcceptedAnswers: string[];
  stage2MissingHintVi: string;
  stage2ExplanationVi: string;
  stage3Menu: string;
  stage3PromptVi: string;
  stage3Placeholder: string;
  stage3CheckKeywords: string[];
  stage3ModelAnswer: string;
  dialogueTurns: Array<{
    npcLine: string;
    npcPronunciation: string;
    npcTranslationVi: string;
    userGoalVi: string;
    acceptedPatterns: string[];
    quickReplies: string[];
    hintVi: string;
    isSurpriseMistake?: boolean;
  }>;
  swapChallengeVi: string;
  swapAcceptedPatterns: string[];
  swapModelAnswer: string;
  reviewQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanationVi: string;
    followUpPrompt: string;
    followUpOptions: string[];
    followUpCorrectIndex: number;
    followUpExplanationVi: string;
  };
}

export const ENGLISH_12_MODULES: CurriculumModuleSpec[] = [
  { code: 'E01', language: 'english', taskVi: 'Chào, đánh vần tên, số điện thoại', grammarVi: 'I am, you are, my/your, what', evidenceVi: 'Giới thiệu và xác nhận tên', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E02', language: 'english', taskVi: 'Gia đình, nghề, người quen', grammarVi: 'he/she/they, be, a/an, sở hữu ’s', evidenceVi: 'Giới thiệu hai người qua ảnh', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E03', language: 'english', taskVi: 'Nhà cửa, đồ dùng, vị trí', grammarVi: 'số nhiều, this/these, there is/are, in/on/under', evidenceVi: 'Tìm đúng đồ thất lạc', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E04', language: 'english', taskVi: 'Lịch sinh hoạt, giờ giấc', grammarVi: 'hiện tại đơn, -s, do/does, trạng từ tần suất', evidenceVi: 'Hỏi và kể lịch ngày thường', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E05', language: 'english', taskVi: 'Quán ăn, món, lượng, giá', grammarVi: "đếm được/không đếm được, some/any, I'd like", evidenceVi: 'Đặt món, sửa một chi tiết', hasFullJourney: true, reviewStatus: 'draft_sample' },
  { code: 'E06', language: 'english', taskVi: 'Phương tiện, địa điểm, chỉ đường', grammarVi: 'can/could, mệnh lệnh, giới từ chỉ hướng', evidenceVi: 'Đi đúng đường theo lời chỉ', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E07', language: 'english', taskVi: 'Quần áo, màu sắc, hoạt động', grammarVi: 'hiện tại tiếp diễn & hiện tại đơn, tân ngữ', evidenceVi: 'Tìm người ở ga qua mô tả', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E08', language: 'english', taskVi: 'Hôm qua, chuyến đi, sự cố', grammarVi: 'was/were, quá khứ đơn, did, bất quy tắc', evidenceVi: 'Kể lại việc lỡ xe', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E09', language: 'english', taskVi: 'Lịch hẹn, kế hoạch, đổi giờ', grammarVi: 'going to, will, hiện tại tiếp diễn chỉ lịch hẹn', evidenceVi: 'Dời và xác nhận lịch', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E10', language: 'english', taskVi: 'Mua sắm, dịch vụ, lựa chọn', grammarVi: 'so sánh hơn/nhất, too/enough, much/many', evidenceVi: 'Chọn phương án trong ngân sách', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E11', language: 'english', taskVi: 'Công việc, quy định, hướng dẫn', grammarVi: 'have to, must, should, because/so, if cơ bản', evidenceVi: 'Giải thích quy trình nhận việc', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'E12', language: 'english', taskVi: 'Email, kinh nghiệm, tiến độ', grammarVi: 'hiện tại hoàn thành nhập môn', evidenceVi: 'Đọc thư và báo việc đã làm', hasFullJourney: false, reviewStatus: 'draft_sample' },
];

export const CHINESE_12_MODULES: CurriculumModuleSpec[] = [
  { code: 'Z01', language: 'chinese', taskVi: 'Nghe âm, chào, nói tên', grammarVi: '我、你、叫、是、吗', evidenceVi: 'Tự giới thiệu và hỏi tên', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z02', language: 'chinese', taskVi: 'Gia đình, người, nghề', grammarVi: '的、有、谁、几、个、口', evidenceVi: 'Nói số người trong nhà', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z03', language: 'chinese', taskVi: 'Giờ, ngày, lịch học', grammarVi: '点、分、星期、什么时候 (thời gian trước động từ)', evidenceVi: 'Hẹn đúng ngày và giờ', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z04', language: 'chinese', taskVi: 'Địa điểm, đồ vật', grammarVi: '在、哪儿、上、下、里, câu tồn tại 有', evidenceVi: 'Hỏi và tìm một món đồ', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z05', language: 'chinese', taskVi: 'Gọi đồ uống, thanh toán', grammarVi: '要、想、杯、多少、钱', evidenceVi: 'Gọi đúng số cốc và hỏi giá', hasFullJourney: true, reviewStatus: 'draft_sample' },
  { code: 'Z06', language: 'chinese', taskVi: 'Thói quen, sở thích', grammarVi: '喜欢、常常、也、都、不 và 没', evidenceVi: 'Hỏi bạn về cuối tuần', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z07', language: 'chinese', taskVi: 'Giao thông, đường đi', grammarVi: '从…到…、怎么、坐、往', evidenceVi: 'Chọn phương tiện và hỏi đường', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z08', language: 'chinese', taskVi: 'Mua sắm, màu, cỡ', grammarVi: '这/那 + lượng từ, 件、比、太…了', evidenceVi: 'So sánh và đổi hàng', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z09', language: 'chinese', taskVi: 'Học tập, khả năng, xin phép', grammarVi: '会、能、可以, câu hỏi A不A', evidenceVi: 'Xin phép và nói điều làm được', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z10', language: 'chinese', taskVi: 'Đang làm gì, việc đã xong', grammarVi: '正在、呢、了, bổ ngữ kết quả 完/好', evidenceVi: 'Báo tiến độ một việc', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z11', language: 'chinese', taskVi: 'Du lịch, trải nghiệm', grammarVi: '过、没…过、次, phân biệt 了', evidenceVi: 'Hỏi và kể một trải nghiệm', hasFullJourney: false, reviewStatus: 'draft_sample' },
  { code: 'Z12', language: 'chinese', taskVi: 'Thay đổi lịch, giải thích lý do', grammarVi: '因为…所以…、先…再…、但是', evidenceVi: 'Dời hẹn và thống nhất phương án', hasFullJourney: false, reviewStatus: 'draft_sample' },
];

export const SOURCE_INVENTORY: SourceAuditItem[] = [
  { code: 'H1–H3', group: 'HSK & Tiếng Trung', name: 'Chinese Testing International (HSK 3.0)', status: 'Đã đối chiếu', licenseNoteVi: 'Tham khảo chính thức: 3 bậc 9 cấp, 5 nhóm đề cương (任务, 话题, 词汇, 语法, 汉字). Ngày mở thi toàn cầu HSK 3.0 đã kiểm tra: 13/12/2026.', url: 'https://www.chinesetest.cn' },
  { code: 'H4–H5', group: 'HSK & Tiếng Trung', name: 'Gói đề mẫu ZIP & Demo thi trên máy HSK 3.0', status: 'Chưa xác minh đầy đủ', licenseNoteVi: 'Chưa đọc được nội dung bên trong tệp ZIP mẫu; chưa chốt số câu/thời lượng từng cấp và quy tắc kết hợp khẩu ngữ.', url: 'https://www.chinesetest.cn' },
  { code: 'Z1', group: 'HSK & Tiếng Trung', name: 'Michigan State University — Elementary Chinese', status: 'Đã kiểm tra giấy phép', licenseNoteVi: 'Tài liệu giáo trình mở tham khảo. Cần kiểm tra từng cuốn và ngoại lệ (Tập II ghi CC BY-NC 4.0).', url: 'https://openbooks.lib.msu.edu' },
  { code: 'Z4', group: 'HSK & Tiếng Trung', name: 'CC-CEDICT (Trung–Anh)', status: 'Đã kiểm tra giấy phép', licenseNoteVi: 'CC BY-SA 4.0 — bắt buộc ghi nguồn & chia sẻ tương tự nếu phân phối dữ liệu chuyển thể. Nghĩa tiếng Việt phải biên tập riêng.', url: 'https://www.mdbg.net/chinese/dictionary?page=cc-cedict' },
  { code: 'Z5', group: 'HSK & Tiếng Trung', name: 'Hanzi Writer (mã & dữ liệu nét)', status: 'Đã kiểm tra giấy phép', licenseNoteVi: 'Mã nguồn MIT; dữ liệu nét gốc từ Make Me a Hanzi theo Arphic Public License (APPL).', url: 'https://hanziwriter.org' },
  { code: 'A1–A3', group: 'Tiếng Anh & TOEIC', name: 'CEFR & British Council (A1–B2)', status: 'Đã đối chiếu', licenseNoteVi: 'Tham khảo khung năng lực và dẫn liên kết luyện tập. Không quy đổi trực tiếp CEFR sang điểm TOEIC hay HSK.', url: 'https://learnenglish.britishcouncil.org' },
  { code: 'T1–T6', group: 'Tiếng Anh & TOEIC', name: 'ETS TOEIC (L&R 200 câu · S&W riêng)', status: 'Đã đối chiếu', licenseNoteVi: 'Đã xác nhận: L&R 200 câu (Nghe 45p / 100 câu; Đọc 75p / 100 câu). ETS dùng điểm quy đổi riêng — KHÔNG lấy % × 990.', url: 'https://www.ets.org/toeic.html' },
  { code: 'V1–V4', group: 'Phương pháp, Âm thanh & VR', name: 'MDN WebXR / getUserMedia / SpeechRecognition', status: 'Đã đối chiếu', licenseNoteVi: 'Cần HTTPS cho micro, luôn kiểm tra hỗ trợ WebXR trước khi bật nút vào kính và có phương án dự phòng văn bản.', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API' },
  { code: 'V6', group: 'Phương pháp, Âm thanh & VR', name: 'Poly Haven (tài sản 3D)', status: 'Đã kiểm tra giấy phép', licenseNoteVi: 'CC0 (miễn phí cả thương mại, không bắt buộc ghi công). Không suy rộng cho logo/nội dung website khác.', url: 'https://polyhaven.com/license' },
];

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // English: 2 listening_sound + 3 meaning_reading
  {
    id: 'pl-en-1',
    language: 'english',
    skillGroup: 'listening_sound',
    audioText: 'A small tea, please.',
    prompt: 'Nghe câu vừa phát và chọn đúng đồ uống & cỡ:',
    options: ['Trà cỡ nhỏ', 'Trà cỡ lớn', 'Cà phê cỡ nhỏ', 'Chưa biết'],
    correctIndex: 0,
    hintIfWrongVi: 'Tách nghe âm: chú ý cụm “small tea” (trà nhỏ).',
  },
  {
    id: 'pl-en-2',
    language: 'english',
    skillGroup: 'listening_sound',
    audioText: 'My meeting starts at three thirty.',
    prompt: 'Nghe câu và chọn giờ họp:',
    options: ['3:00', '3:13', '3:30', 'Chưa biết'],
    correctIndex: 2,
    hintIfWrongVi: 'Phân biệt đuôi -teen (13) và -ty (30): “three thirty” là 3:30.',
  },
  {
    id: 'pl-en-3',
    language: 'english',
    skillGroup: 'meaning_reading',
    prompt: 'Đọc câu: “She doesn’t work on Sundays.” Câu nào viết ĐÚNG ngữ pháp?',
    options: ['She doesn’t works.', 'She doesn’t work.', 'She don’t work.', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: 'Sau “doesn’t”, động từ trở về nguyên thể “work”.',
  },
  {
    id: 'pl-en-4',
    language: 'english',
    skillGroup: 'meaning_reading',
    prompt: 'Xếp câu đúng: [ like / a / I’d / coffee ]',
    options: ['I’d like a coffee.', 'Like I’d coffee a.', 'A I’d coffee like.', 'Chưa biết'],
    correctIndex: 0,
    hintIfWrongVi: 'Mẫu gọi món lịch sự: I’d like + a + đồ uống.',
  },
  {
    id: 'pl-en-5',
    language: 'english',
    skillGroup: 'meaning_reading',
    prompt: '“Please send the revised schedule to all ___ before noon.”',
    options: ['attend', 'attendees', 'attending', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: 'Sau “all” cần danh từ chỉ người tham dự: attendees.',
  },
  // Chinese: 2 listening_sound + 3 meaning_reading
  {
    id: 'pl-zh-1',
    language: 'chinese',
    skillGroup: 'listening_sound',
    audioText: '两杯茶',
    prompt: 'Nghe cụm tiếng Trung vừa phát và chọn nghĩa đúng:',
    options: ['Một cốc trà', 'Hai cốc trà', 'Hai cốc cà phê', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: '两 (liǎng) = hai, 杯 (bēi) = cốc, 茶 (chá) = trà.',
  },
  {
    id: 'pl-zh-2',
    language: 'chinese',
    skillGroup: 'listening_sound',
    audioText: '你好，我叫王明。',
    prompt: 'Nghe và chọn thông tin đúng:',
    options: ['Tôi tên là Vương Minh', 'Tôi là người Trung Quốc', 'Tôi đi học', 'Chưa biết'],
    correctIndex: 0,
    hintIfWrongVi: '“我叫…” (wǒ jiào) nghĩa là “Tôi tên là…”.',
  },
  {
    id: 'pl-zh-3',
    language: 'chinese',
    skillGroup: 'meaning_reading',
    prompt: 'Đọc: “小林上午九点上课，八点半出门。” Hỏi: 小林几点出门？',
    options: ['八点 (8:00)', '八点半 (8:30)', '九点 (9:00)', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: '出门 là ra khỏi nhà (8:30), còn 上课 là vào học (9:00).',
  },
  {
    id: 'pl-zh-4',
    language: 'chinese',
    skillGroup: 'meaning_reading',
    prompt: 'Chọn câu đúng nghĩa “Tôi muốn một cốc trà”:',
    options: ['我要茶一杯。', '我要一杯茶。', '一杯茶我要吗？', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: 'Cấu trúc đúng: 我要 + số + lượng từ 杯 + đồ uống.',
  },
  {
    id: 'pl-zh-5',
    language: 'chinese',
    skillGroup: 'meaning_reading',
    prompt: 'Muốn nói “Hôm qua tôi đã KHÔNG đi học”, chọn từ phủ định đúng: 我昨天 ___ 去学校。',
    options: ['不 (bù)', '没 (méi)', '很 (hěn)', 'Chưa biết'],
    correctIndex: 1,
    hintIfWrongVi: 'Nói việc trong quá khứ đã không xảy ra thường dùng 没 (méi).',
  },
];

export const FLAGSHIP_LESSONS: Record<'E05' | 'Z05', FlagshipLessonSpec> = {
  E05: {
    code: 'E05',
    language: 'english',
    title: 'E05 · A coffee to go',
    subtitleVi: 'Đặt một đồ uống, xử lý nhầm cỡ/món và hỏi giá tiền trong 15 phút.',
    durationMinutes: 15,
    canDoVi: 'Gọi đúng đồ uống, sửa khi nhân viên ghi nhầm, chọn mang đi hoặc dùng tại quán và hỏi giá.',
    vocab: [
      { term: 'coffee', pronunciation: '/ˈkɔːfi/', meaningVi: 'cà phê', noteVi: 'Danh từ không đếm được, nhưng 1 suất gọi là “a coffee”.' },
      { term: 'tea', pronunciation: '/tiː/', meaningVi: 'trà', noteVi: 'Tương tự: “a small tea”.' },
      { term: 'small', pronunciation: '/smɔːl/', meaningVi: 'cỡ nhỏ', noteVi: 'Chú ý âm /l/ cuối.' },
      { term: 'large', pronunciation: '/lɑːrdʒ/', meaningVi: 'cỡ lớn', noteVi: 'Trái nghĩa với small.' },
      { term: 'to go', pronunciation: '/tə ɡoʊ/', meaningVi: 'mang đi', noteVi: 'Tương đương “takeaway” (Anh-Anh).' },
      { term: 'for here', pronunciation: '/fɔːr hɪr/', meaningVi: 'dùng tại quán', noteVi: 'Cặp hỏi kinh điển: “For here or to go?”' },
    ],
    grammarTitleVi: 'Mẫu lịch sự: I’d like + cụm danh từ',
    grammarNoteVi: '“I’d like” là viết tắt của “I would like”, nghe lịch sự hơn “I want”. Với một suất đồ uống gọi tại quán, bạn có thể nói “a small coffee” nhưng không áp dụng máy móc cho mọi danh từ không đếm được.',
    stage1Rounds: [
      {
        audioText: 'A small tea, please.',
        promptVi: 'Lần 1: Nghe và chọn đúng hình/mô tả đồ uống:',
        options: [
          { label: 'Trà cỡ nhỏ', sub: 'Small tea', correct: true },
          { label: 'Trà cỡ lớn', sub: 'Large tea', correct: false },
          { label: 'Cà phê cỡ nhỏ', sub: 'Small coffee', correct: false },
        ],
        explanationVi: '“A small tea, please” = Một ly trà cỡ nhỏ.',
      },
      {
        audioText: 'A large tea, please.',
        promptVi: 'Lần 2 (đổi cỡ): Nghe lại và chọn đúng đáp án:',
        options: [
          { label: 'Trà cỡ nhỏ', sub: 'Small tea', correct: false },
          { label: 'Trà cỡ lớn', sub: 'Large tea', correct: true },
          { label: 'Cà phê cỡ lớn', sub: 'Large coffee', correct: false },
        ],
        explanationVi: 'Từ khóa đổi từ “small” thành “large” → Trà cỡ lớn.',
      },
    ],
    stage2Tokens: ['like', 'a', "I'd", 'small', 'coffee'],
    stage2AcceptedAnswers: ["i'd like a small coffee", 'id like a small coffee'],
    stage2MissingHintVi: 'Gợi ý thứ tự: Chủ ngữ (I’d) → động từ (like) → mạo từ (a) → cỡ (small) → món (coffee).',
    stage2ExplanationVi: 'Đáp án chuẩn: “I’d like a small coffee.” (chấp nhận có hoặc không dấu chấm).',
    stage3Menu: 'Small coffee $3  ·  Large coffee $4  ·  Tea $2',
    stage3PromptVi: 'Nhiệm vụ: Bạn muốn mua CÀ PHÊ mang đi với ngân sách dưới $4. Hãy tự viết câu gọi món:',
    stage3Placeholder: 'Ví dụ: I’d like a small coffee to go, please.',
    stage3CheckKeywords: ['small', 'coffee'],
    stage3ModelAnswer: "I'd like a small coffee to go, please.",
    dialogueTurns: [
      {
        npcLine: 'Hi! What can I get you?',
        npcPronunciation: '/haɪ wʌt kæn aɪ ɡet juː/',
        npcTranslationVi: 'Chào bạn! Tôi có thể lấy gì cho bạn?',
        userGoalVi: 'Gọi 1 ly cà phê cỡ nhỏ lịch sự.',
        acceptedPatterns: ['small coffee', "can i have a small coffee", "i'd like a small coffee", 'small one'],
        quickReplies: ["I'd like a small coffee, please.", 'Can I have a small coffee?', 'Coffee'],
        hintVi: 'Dùng “I’d like a small coffee, please.” Nếu chỉ nói “Coffee”, nhân viên sẽ hỏi lại cỡ.',
      },
      {
        npcLine: 'A large coffee?',
        npcPronunciation: '/ə lɑːrdʒ ˈkɔːfi/',
        npcTranslationVi: 'Một ly cà phê cỡ lớn đúng không? (Nhân viên ghi nhầm!)',
        userGoalVi: 'Sửa lại rằng bạn muốn cỡ NHỎ (small).',
        acceptedPatterns: ['no', 'small', 'not large'],
        quickReplies: ['No, a small one, please.', 'No, small coffee, please.'],
        hintVi: 'Bắt đầu bằng “No,” rồi nhắc lại “a small one, please.”',
        isSurpriseMistake: true,
      },
      {
        npcLine: 'For here or to go?',
        npcPronunciation: '/fɔːr hɪr ɔːr tə ɡoʊ/',
        npcTranslationVi: 'Bạn dùng tại quán hay mang đi?',
        userGoalVi: 'Chọn mang đi (to go) và hỏi giá tiền (How much?).',
        acceptedPatterns: ['to go', 'how much'],
        quickReplies: ['To go, please. How much is it?', 'To go, please.'],
        hintVi: 'Nói “To go, please. How much is it?”',
      },
      {
        npcLine: 'Three dollars.',
        npcPronunciation: '/θriː ˈdɑːlərz/',
        npcTranslationVi: 'Ba đô la.',
        userGoalVi: 'Xác nhận và cảm ơn nhân viên.',
        acceptedPatterns: ['thank', 'thanks', 'here you go', 'ok', 'great'],
        quickReplies: ['Thank you!', 'Here you go. Thanks!'],
        hintVi: 'Nói “Thank you!” hoặc “Here you go. Thanks!”',
      },
    ],
    swapChallengeVi: 'Thử thách đổi kịch bản (không nhìn mẫu): Hãy gọi 1 ly TRÀ dùng tại quán (for here) và hỏi giá.',
    swapAcceptedPatterns: ['tea', 'for here'],
    swapModelAnswer: "I'd like a tea for here, please. How much is it?",
    reviewQuestion: {
      prompt: 'Câu kiểm thử sửa lỗi: “Please send the revised schedule to all ___ before noon.”',
      options: ['attend', 'attendees', 'attending', 'attended'],
      correctIndex: 1,
      explanationVi: 'Sau “all” ở đây cần danh từ số nhiều chỉ những người nhận lịch → attendees (người tham dự).',
      followUpPrompt: 'Luyện lại lỗi họ từ (word family): “Every new ___ receives a handbook on day one.”',
      followUpOptions: ['employ', 'employee', 'employing', 'employment'],
      followUpCorrectIndex: 1,
      followUpExplanationVi: 'Sau “Every new” cần danh từ chỉ người lao động/nhân viên → employee.',
    },
  },
  Z05: {
    code: 'Z05',
    language: 'chinese',
    title: 'Z05 · 我要一杯茶',
    subtitleVi: 'Gọi đồ uống bằng tiếng Trung, sửa nhầm số lượng và hỏi giá trong 15 phút.',
    durationMinutes: 15,
    canDoVi: 'Gọi đúng số cốc + lượng từ 杯, sửa khi quán nghe nhầm 一/两 và hỏi giá 多少钱.',
    vocab: [
      { term: '茶', pronunciation: 'chá', meaningVi: 'trà', noteVi: 'Thanh 2 đi lên.' },
      { term: '咖啡', pronunciation: 'kāfēi', meaningVi: 'cà phê', noteVi: 'Từ phiên âm, cả 2 âm đều thanh 1.' },
      { term: '杯', pronunciation: 'bēi', meaningVi: 'cốc, ly (lượng từ)', noteVi: 'Đặt giữa số lượng và tên đồ uống.' },
      { term: '要', pronunciation: 'yào', meaningVi: 'muốn lấy', noteVi: 'Dùng khi gọi món trực tiếp.' },
      { term: '多少', pronunciation: 'duōshao', meaningVi: 'bao nhiêu', noteVi: 'Chữ 少 đọc thanh nhẹ khi đứng sau 多.' },
      { term: '钱', pronunciation: 'qián', meaningVi: 'tiền', noteVi: '多少钱？= Bao nhiêu tiền?' },
    ],
    grammarTitleVi: 'Mẫu gọi món: 我要 + số + 杯 + đồ uống',
    grammarNoteVi: 'Phân biệt 两杯 (hai cốc — dùng 两 khi đứng trước lượng từ) và 二 (số đếm thông thường). Trong từ điển 一 là yī, nhưng khi nói trước thanh 1 杯 sẽ biến điệu thành yì bēi.',
    stage1Rounds: [
      {
        audioText: '两杯茶',
        promptVi: 'Lần 1: Nghe âm thanh và chọn đúng hình/mô tả:',
        options: [
          { label: '1 cốc trà', sub: '一杯茶', correct: false },
          { label: '2 cốc trà', sub: '两杯茶', correct: true },
          { label: '2 cốc cà phê', sub: '两杯咖啡', correct: false },
        ],
        explanationVi: '两杯茶 (liǎng bēi chá) = hai cốc trà.',
      },
      {
        audioText: '两杯咖啡',
        promptVi: 'Lần 2 (đổi món): Nghe lại và chọn đúng đáp án:',
        options: [
          { label: '2 cốc trà', sub: '两杯茶', correct: false },
          { label: '1 cốc cà phê', sub: '一杯咖啡', correct: false },
          { label: '2 cốc cà phê', sub: '两杯咖啡', correct: true },
        ],
        explanationVi: 'Danh từ đổi từ 茶 (trà) sang 咖啡 (cà phê) → hai cốc cà phê.',
      },
    ],
    stage2Tokens: ['我要', '茶', '一杯'],
    stage2AcceptedAnswers: ['我要一杯茶', '我要一杯茶。'],
    stage2MissingHintVi: 'Nếu thiếu 杯, hãy nhìn chiếc cốc: tiếng Trung cần lượng từ giữa số và tên món → 我要 + 一杯 + 茶。',
    stage2ExplanationVi: 'Đáp án chuẩn: 我要一杯茶。(Wǒ yào yì bēi chá.)',
    stage3Menu: '茶 8元  ·  咖啡 15元',
    stage3PromptVi: 'Nhiệm vụ: Tự nhập câu gọi 1 cốc trà cho một người bằng chữ Hán hoặc Pinyin:',
    stage3Placeholder: 'Ví dụ: 我要一杯茶 hoặc wo yao yi bei cha',
    stage3CheckKeywords: ['茶', 'cha', '一杯', 'yi bei'],
    stage3ModelAnswer: '我要一杯茶。',
    dialogueTurns: [
      {
        npcLine: '您好，您要什么？',
        npcPronunciation: 'Nín hǎo, nín yào shénme?',
        npcTranslationVi: 'Chào anh/chị, anh/chị dùng gì ạ?',
        userGoalVi: 'Gọi 1 cốc trà (我要一杯茶).',
        acceptedPatterns: ['一杯茶', '我要一杯茶', 'yi bei cha', '茶'],
        quickReplies: ['我要一杯茶。', '一杯茶，谢谢。', '茶'],
        hintVi: 'Gợi ý: số (一) → lượng từ (杯) → món (茶). Nếu chỉ nói “茶”, nhân viên sẽ hỏi “您要几杯？”',
      },
      {
        npcLine: '两杯茶，对吗？',
        npcPronunciation: 'Liǎng bēi chá, duì ma?',
        npcTranslationVi: 'Hai cốc trà đúng không ạ? (Nhân viên nghe nhầm!)',
        userGoalVi: 'Sửa lại: KHÔNG phải hai, chỉ MỘT cốc (不是，一杯).',
        acceptedPatterns: ['不是', '一杯', 'bu shi', 'yi bei', '一'],
        quickReplies: ['不是，一杯。', '不对，我要一杯茶。'],
        hintVi: 'Dùng “不是，一杯。” (Bú shì, yì bēi — Không, một cốc).',
        isSurpriseMistake: true,
      },
      {
        npcLine: '好的。',
        npcPronunciation: 'Hǎo de.',
        npcTranslationVi: 'Vâng ạ.',
        userGoalVi: 'Hỏi giá tiền (多少钱？).',
        acceptedPatterns: ['多少', '钱', 'duo shao', 'duoshao'],
        quickReplies: ['多少钱？', '请问多少钱？'],
        hintVi: 'Nói “多少钱？” (Duōshao qián? — Bao nhiêu tiền?).',
      },
      {
        npcLine: '八元。',
        npcPronunciation: 'Bā yuán.',
        npcTranslationVi: 'Tám tệ.',
        userGoalVi: 'Cảm ơn nhân viên (谢谢).',
        acceptedPatterns: ['谢谢', 'xie', '好', 'hao'],
        quickReplies: ['谢谢！', '好的，谢谢！'],
        hintVi: 'Nói “谢谢！” (Xièxie — Cảm ơn!).',
      },
    ],
    swapChallengeVi: 'Thử thách đổi kịch bản: Gọi 2 cốc cà phê (tổng hóa đơn 30元) và hỏi giá.',
    swapAcceptedPatterns: ['两杯咖啡', 'liang bei kafei', '咖啡'],
    swapModelAnswer: '我要两杯咖啡，多少钱？',
    reviewQuestion: {
      prompt: 'Câu kiểm thử đọc hiểu: “小林上午九点上课，八点半出门。” Hỏi: 小林几点出门？',
      options: ['八点 (8:00)', '八点半 (8:30)', '九点 (9:00)'],
      correctIndex: 1,
      explanationVi: '出门 là ra khỏi nhà (8:30), còn 上课 là bắt đầu vào học (9:00). Đừng nhầm hai mốc thời gian!',
      followUpPrompt: 'Luyện lại phân biệt thời điểm: “他七点起床，七点四十吃早饭。” Hỏi: Anh ấy ăn sáng lúc mấy giờ?',
      followUpOptions: ['七点 (7:00)', '七点四十 (7:40)', '八点 (8:00)'],
      followUpCorrectIndex: 1,
      followUpExplanationVi: '吃早饭 = ăn sáng (7:40); 起床 = thức dậy (7:00).',
    },
  },
};
