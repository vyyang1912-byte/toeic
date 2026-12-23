import { GrammarLesson } from '../types';

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  // English Grammar
  {
    id: 'en-g-01',
    language: 'english',
    level: 'A0',
    topic: 'Be Verbs',
    title: 'Động từ to be: am / is / are',
    explanationVi:
      'Động từ "to be" dùng để giới thiệu tên, nghề nghiệp, tuổi tác, cảm xúc, vị trí hoặc mô tả tính chất của sự vật ở hiện tại. Không dùng "to be" đi cùng trực tiếp với động từ thường nguyên mẫu.',
    formula: 'Khẳng định: S + am/is/are + N/Adj · Phủ định: S + am/is/are + not · Nghi vấn: Am/Is/Are + S + ...?',
    whenToUseVi: 'Dùng khi không có động từ hành động chính trong câu (ví dụ: I am happy, She is a teacher).',
    positiveExamples: [
      { sentence: 'I am a beginner.', pronunciation: '/aɪ æm ə bɪˈɡɪnər/', translationVi: 'Tôi là người mới bắt đầu.' },
      { sentence: 'She is from Da Nang.', pronunciation: '/ʃiː ɪz frɒm dɑː næŋ/', translationVi: 'Cô ấy đến từ Đà Nẵng.' },
      { sentence: 'They are my classmates.', pronunciation: '/ðeɪ ɑːr maɪ ˈklæsmeɪts/', translationVi: 'Họ là bạn cùng lớp của tôi.' },
    ],
    negativeExamples: [
      { sentence: 'I am not tired today.', pronunciation: '/aɪ æm nɒt ˈtaɪərd təˈdeɪ/', translationVi: 'Hôm nay tôi không mệt.' },
      { sentence: 'He is not at the office.', pronunciation: '/hiː ɪz nɒt æt ði ˈɒfɪs/', translationVi: 'Anh ấy không ở văn phòng.' },
    ],
    commonMistakesVi: [
      'Lỗi: "I am work here." -> Đúng: "I work here." (không ghép am với động từ thường work).',
      'Lỗi: "She are happy." -> Đúng: "She is happy." (ngôi thứ ba số ít đi với is).',
    ],
    exercises: [
      {
        id: 'en-g-01-q1',
        type: 'multiple_choice',
        question: 'My brother ___ an engineer.',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'is',
        explanationVi: '"My brother" là chủ ngữ ngôi thứ ba số ít nên dùng "is".',
      },
      {
        id: 'en-g-01-q2',
        type: 'multiple_choice',
        question: 'We ___ ready for the lesson.',
        options: ['am', 'is', 'are', 'being'],
        correctAnswer: 'are',
        explanationVi: 'Chủ ngữ số nhiều "We" đi cùng động từ to be "are".',
      },
    ],
  },
  {
    id: 'en-g-02',
    language: 'english',
    level: 'A0',
    topic: 'Present Simple',
    title: 'Thì Hiện tại đơn (Simple Present)',
    explanationVi:
      'Thì Hiện tại đơn diễn tả thói quen lặp lại hằng ngày, sự thật hiển nhiên, lịch trình cố định và sở thích lâu dài. Với chủ ngữ he/she/it, nhớ thêm -s hoặc -es vào động từ.',
    formula: 'S + V(s/es) + O · Phủ định: S + do/does + not + V · Nghi vấn: Do/Does + S + V?',
    whenToUseVi: 'Khi có dấu hiệu: every day, usually, always, often, sometimes, never.',
    positiveExamples: [
      { sentence: 'I study English every evening.', pronunciation: '/aɪ ˈstʌdi ˈɪŋɡlɪʃ ˈevri ˈiːvnɪŋ/', translationVi: 'Tôi học tiếng Anh mỗi buổi tối.' },
      { sentence: 'He drinks green tea in the morning.', pronunciation: '/hiː drɪŋks ɡriːn tiː ɪn ðə ˈmɔːrnɪŋ/', translationVi: 'Anh ấy uống trà xanh vào buổi sáng.' },
    ],
    negativeExamples: [
      { sentence: 'They do not work on Sundays.', pronunciation: '/ðeɪ duː nɒt wɜːrk ɒn ˈsʌndeɪz/', translationVi: 'Họ không làm việc vào Chủ nhật.' },
      { sentence: 'She does not like spicy food.', pronunciation: '/ʃiː dʌz nɒt laɪk ˈspaɪsi fuːd/', translationVi: 'Cô ấy không thích đồ ăn cay.' },
    ],
    commonMistakesVi: [
      'Lỗi: "She live in Ho Chi Minh City." -> Đúng: "She lives in Ho Chi Minh City."',
      'Lỗi: "Does he likes coffee?" -> Đúng: "Does he like coffee?" (sau does động từ về nguyên mẫu).',
    ],
    exercises: [
      {
        id: 'en-g-02-q1',
        type: 'multiple_choice',
        question: 'Linh ___ to work by bus every day.',
        options: ['go', 'goes', 'going', 'is go'],
        correctAnswer: 'goes',
        explanationVi: 'Linh là ngôi thứ 3 số ít, động từ "go" thêm "-es" thành "goes".',
      },
      {
        id: 'en-g-02-q2',
        type: 'fill_blank',
        question: 'They ___ (not/eat) meat.',
        correctAnswer: "don't eat",
        explanationVi: 'Chủ ngữ "They" dùng trợ động từ "do not" / "don\'t" + động từ nguyên mẫu "eat".',
      },
    ],
  },
  {
    id: 'en-g-03',
    language: 'english',
    level: 'A1',
    topic: 'Present Continuous',
    title: 'Thì Hiện tại tiếp diễn (Present Continuous)',
    explanationVi:
      'Diễn tả hành động đang xảy ra ngay tại thời điểm nói hoặc xung quanh thời điểm hiện tại. Cấu trúc gồm động từ to be (am/is/are) kết hợp với động từ thêm -ing.',
    formula: 'S + am/is/are + V-ing · Phủ định: S + am/is/are + not + V-ing',
    whenToUseVi: 'Dấu hiệu thường gặp: now, right now, at the moment, Look!, Listen!',
    positiveExamples: [
      { sentence: 'I am practicing vocabulary right now.', translationVi: 'Ngay lúc này tôi đang luyện tập từ vựng.' },
      { sentence: 'Look! It is raining outside.', translationVi: 'Nhìn kìa! Ngoài trời đang mưa.' },
    ],
    negativeExamples: [
      { sentence: 'He is not watching TV at the moment.', translationVi: 'Lúc này anh ấy không đang xem TV.' },
    ],
    commonMistakesVi: [
      'Lỗi: "I am know the answer." -> Đúng: "I know the answer." (động từ chỉ trạng thái như know, like, want thường không dùng tiếp diễn).',
      'Lỗi quên "to be": "She reading a book." -> Đúng: "She is reading a book."',
    ],
    exercises: [
      {
        id: 'en-g-03-q1',
        type: 'multiple_choice',
        question: 'Listen! Someone ___ at the door.',
        options: ['knock', 'knocks', 'is knocking', 'knocked'],
        correctAnswer: 'is knocking',
        explanationVi: '"Listen!" báo hiệu hành động đang diễn ra ngay lúc nói nên dùng hiện tại tiếp diễn.',
      },
    ],
  },
  {
    id: 'en-g-04',
    language: 'english',
    level: 'A1',
    topic: 'Past Simple',
    title: 'Thì Quá khứ đơn (Past Simple)',
    explanationVi:
      'Dùng để kể về hành động đã xảy ra và kết thúc hoàn toàn trong quá khứ (hôm qua, tuần trước, năm ngoái). Động từ có quy tắc thêm -ed, động từ bất quy tắc học theo cột 2 (V2).',
    formula: 'S + V2/V-ed · Phủ định: S + did not (didn\'t) + V · Nghi vấn: Did + S + V?',
    whenToUseVi: 'Dấu hiệu: yesterday, last week, two days ago, in 2022.',
    positiveExamples: [
      { sentence: 'We visited Hue last summer.', translationVi: 'Chúng tôi đã đi thăm Huế vào mùa hè năm ngoái.' },
      { sentence: 'I bought a new notebook yesterday.', translationVi: 'Hôm qua tôi đã mua một quyển vở mới.' },
    ],
    negativeExamples: [
      { sentence: 'She did not attend the meeting yesterday.', translationVi: 'Hôm qua cô ấy đã không tham dự cuộc họp.' },
    ],
    commonMistakesVi: [
      'Lỗi: "I didn\'t went to school." -> Đúng: "I didn\'t go to school." (sau didn\'t dùng động từ nguyên mẫu).',
    ],
    exercises: [
      {
        id: 'en-g-04-q1',
        type: 'multiple_choice',
        question: 'They ___ a movie together last night.',
        options: ['watch', 'watches', 'watched', 'watching'],
        correctAnswer: 'watched',
        explanationVi: '"last night" là quá khứ nên dùng động từ có quy tắc "watched".',
      },
    ],
  },
  {
    id: 'en-g-05',
    language: 'english',
    level: 'A2',
    topic: 'Present Perfect',
    title: 'Thì Hiện tại hoàn thành (Present Perfect)',
    explanationVi:
      'Diễn tả trải nghiệm, hành động bắt đầu ở quá khứ kéo dài đến hiện tại, hoặc việc vừa mới xảy ra có liên quan đến hiện tại.',
    formula: 'S + have/has + V3/V-ed · Phủ định: S + have/has + not + V3/V-ed',
    whenToUseVi: 'Thường đi với: already, yet, just, ever, never, since (+ mốc thời gian), for (+ khoảng thời gian).',
    positiveExamples: [
      { sentence: 'I have studied English for three months.', translationVi: 'Tôi đã học tiếng Anh được ba tháng rồi.' },
      { sentence: 'She has just finished her homework.', translationVi: 'Cô ấy vừa mới làm xong bài tập về nhà.' },
    ],
    negativeExamples: [
      { sentence: 'We have not visited Japan yet.', translationVi: 'Chúng tôi vẫn chưa từng đến thăm Nhật Bản.' },
    ],
    commonMistakesVi: [
      'Lỗi: "I have lived here since 2 years." -> Đúng: "for 2 years" (for + khoảng thời gian; since + mốc thời gian).',
    ],
    exercises: [
      {
        id: 'en-g-05-q1',
        type: 'multiple_choice',
        question: 'He has worked at this company ___ 2021.',
        options: ['for', 'since', 'ago', 'in'],
        correctAnswer: 'since',
        explanationVi: '2021 là một mốc thời gian cụ thể nên dùng "since".',
      },
    ],
  },
  {
    id: 'en-g-06',
    language: 'english',
    level: 'TOEIC Foundation',
    topic: 'Parts of Speech in TOEIC',
    title: 'Vị trí từ loại thường gặp trong TOEIC Part 5',
    explanationVi:
      'Trong TOEIC Part 5, rất nhiều câu kiểm tra khả năng nhận biết nhanh vị trí Danh từ (N), Tính từ (Adj), Trạng từ (Adv), và Động từ (V). Chỉ cần nhìn trước và sau chỗ trống là có thể giải nhanh.',
    formula: 'a/an/the + (Adv) + Adj + N · V + Adv / Adv + V · giới từ + N/V-ing',
    whenToUseVi: 'Khi 4 đáp án có cùng gốc từ nhưng khác đuôi (-tion, -ive, -ly, -ize).',
    positiveExamples: [
      { sentence: 'Please review the attached document carefully.', translationVi: 'Vui lòng xem xét tài liệu đính kèm một cách cẩn thận.' },
      { sentence: 'The team made a significant improvement.', translationVi: 'Đội ngũ đã tạo ra một sự cải thiện đáng kể.' },
    ],
    negativeExamples: [
      { sentence: 'Incorrect: She speaks fluent. -> Correct: She speaks fluently.', translationVi: 'Bổ nghĩa cho động từ thường speaks phải dùng trạng từ fluently.' },
    ],
    commonMistakesVi: [
      'Nhầm tính từ sau động từ thường thay vì trạng từ (VD: work careful -> work carefully).',
      'Quên rằng sau "very" cần tính từ hoặc trạng từ, không đi với danh từ.',
    ],
    exercises: [
      {
        id: 'en-g-06-q1',
        type: 'multiple_choice',
        question: 'Ms. Park completed the project ahead of schedule very ___.',
        options: ['efficiency', 'efficient', 'efficiently', 'efficiencies'],
        correctAnswer: 'efficiently',
        explanationVi: 'Cần trạng từ (efficiently) để bổ nghĩa cho động từ "completed".',
      },
    ],
  },

  // Chinese Grammar (HSK 3.0)
  {
    id: 'zh-g-01',
    language: 'chinese',
    level: 'HSK 3.0 Level 1',
    hskTag: 'HSK 3.0 Level 1',
    topic: '是 (shì)',
    title: 'Câu chữ 是 (shì) — "là"',
    explanationVi:
      'Động từ 是 dùng để nối hai danh từ (A là B), thường dùng giới thiệu tên, quốc tịch, nghề nghiệp hoặc danh tính. Lưu ý: tiếng Trung không dùng 是 trước tính từ như tiếng Anh (không nói 我是很高).',
    formula: 'Khẳng định: A + 是 + B · Phủ định: A + 不是 + B · Nghi vấn: A + 是 + B + 吗？',
    whenToUseVi: 'Dùng khi giới thiệu "tôi là...", "đây là...", "cô ấy là...".',
    positiveExamples: [
      { sentence: '我是越南学生。', pronunciation: 'Wǒ shì Yuènán xuésheng.', translationVi: 'Tôi là sinh viên Việt Nam.' },
      { sentence: '这是我的书。', pronunciation: 'Zhè shì wǒ de shū.', translationVi: 'Đây là sách của tôi.' },
    ],
    negativeExamples: [
      { sentence: '他不是老师。', pronunciation: 'Tā bú shì lǎoshī.', translationVi: 'Anh ấy không phải là giáo viên.' },
    ],
    commonMistakesVi: [
      'Lỗi: "我是很忙。" -> Đúng: "我很忙。" (trước tính từ 忙 dùng phó từ 很, không dùng 是).',
      'Lưu ý biến điệu: 不 đọc là bú (thanh 2) khi đứng trước 是 (thanh 4).',
    ],
    exercises: [
      {
        id: 'zh-g-01-q1',
        type: 'multiple_choice',
        question: 'Chọn câu đúng nghĩa "Cô ấy không phải là bác sĩ":',
        options: ['她不是医生。', '她没是医生。', '她不很医生。', '她是没医生。'],
        correctAnswer: '她不是医生。',
        explanationVi: 'Phủ định của 是 luôn dùng 不 -> 不是 (bú shì).',
      },
    ],
  },
  {
    id: 'zh-g-02',
    language: 'chinese',
    level: 'HSK 3.0 Level 1',
    hskTag: 'HSK 3.0 Level 1',
    topic: '有 (yǒu) & 没有 (méi yǒu)',
    title: 'Động từ 有 (có) và phủ định 没有 (không có)',
    explanationVi:
      '有 mang nghĩa sở hữu ("có") hoặc tồn tại ("ở đâu đó có cái gì"). Điểm cực kỳ quan trọng: phủ định của 有 BẮT BUỘC dùng 没 (没有), tuyệt đối không dùng 不有.',
    formula: 'Khẳng định: S + 有 + N · Phủ định: S + 没有 (没) + N',
    whenToUseVi: 'Nói về sở hữu (có tiền, có thời gian) hoặc số lượng thành viên gia đình.',
    positiveExamples: [
      { sentence: '我有一个弟弟。', pronunciation: 'Wǒ yǒu yí gè dìdi.', translationVi: 'Tôi có một người em trai.' },
      { sentence: '今天我有时间。', pronunciation: 'Jīntiān wǒ yǒu shíjiān.', translationVi: 'Hôm nay tôi có thời gian.' },
    ],
    negativeExamples: [
      { sentence: '我没有中国朋友。', pronunciation: 'Wǒ méiyǒu Zhōngguó péngyou.', translationVi: 'Tôi không có bạn Trung Quốc.' },
    ],
    commonMistakesVi: [
      'Lỗi rất hay gặp: "我不有时间。" -> Đúng: "我没有时间。" (luôn phủ định 有 bằng 没).',
    ],
    exercises: [
      {
        id: 'zh-g-02-q1',
        type: 'multiple_choice',
        question: '我 ___ 钱。(Tôi không có tiền.)',
        options: ['不有', '没有', '不是', '没是'],
        correctAnswer: '没有',
        explanationVi: 'Phủ định của 有 luôn là 没有 (méi yǒu).',
      },
    ],
  },
  {
    id: 'zh-g-03',
    language: 'chinese',
    level: 'HSK 3.0 Level 1',
    hskTag: 'HSK 3.0 Level 1',
    topic: '在 (zài)',
    title: 'Câu chỉ vị trí với 在 (ở / tại)',
    explanationVi:
      '在 có thể làm động từ ("ở đâu") hoặc giới từ chỉ địa điểm thực hiện hành động ("làm gì ở đâu"). Khác với tiếng Việt ("tôi học ở trường"), tiếng Trung đặt cụm "在 + địa điểm" TRƯỚC động từ hành động!',
    formula: 'Vị trí: S + 在 + Địa điểm · Hành động tại nơi: S + 在 + Địa điểm + V + O',
    whenToUseVi: 'Khi muốn nói vị trí của người/vật hoặc nơi diễn ra một hành động.',
    positiveExamples: [
      { sentence: '我在河内。', pronunciation: 'Wǒ zài Hénèi.', translationVi: 'Tôi đang ở Hà Nội.' },
      { sentence: '我在家学习汉语。', pronunciation: 'Wǒ zài jiā xuéxí Hànyǔ.', translationVi: 'Tôi học tiếng Trung ở nhà.' },
    ],
    negativeExamples: [
      { sentence: '他不在公司。', pronunciation: 'Tā bú zài gōngsī.', translationVi: 'Anh ấy không ở công ty.' },
    ],
    commonMistakesVi: [
      'Lỗi dịch từng chữ tiếng Việt: "我学习汉语在家。" -> Đúng: "我在家学习汉语。"',
    ],
    exercises: [
      {
        id: 'zh-g-03-q1',
        type: 'multiple_choice',
        question: 'Cách nói tự nhiên nhất của "Anh ấy làm việc ở Bắc Kinh":',
        options: ['他工作在北京。', '他在北京工作。', '在北京他工作在。', '他去工作北京。'],
        correctAnswer: '他在北京工作。',
        explanationVi: 'Trong tiếng Trung, cụm địa điểm "在北京" đứng trước động từ "工作".',
      },
    ],
  },
  {
    id: 'zh-g-04',
    language: 'chinese',
    level: 'HSK 3.0 Level 1',
    hskTag: 'HSK 3.0 Level 1',
    topic: '吗 (ma) & 呢 (ne)',
    title: 'Trợ từ nghi vấn 吗 và 呢',
    explanationVi:
      'Để tạo câu hỏi Có/Không, chỉ cần thêm 吗 vào cuối câu trần thuật mà không cần đảo ngữ. Còn 呢 dùng để hỏi lại ngắn gọn ("còn bạn thì sao?") hoặc hỏi vị trí ("đâu rồi?").',
    formula: 'Câu hỏi Có/Không: Câu trần thuật + 吗？ · Hỏi lại: Chủ ngữ + 呢？',
    whenToUseVi: 'Dùng trong giao tiếp hằng ngày khi xác nhận thông tin hoặc hỏi ngược lại.',
    positiveExamples: [
      { sentence: '你是老师吗？', pronunciation: 'Nǐ shì lǎoshī ma?', translationVi: 'Bạn là giáo viên phải không?' },
      { sentence: '我很好，你呢？', pronunciation: 'Wǒ hěn hǎo, nǐ ne?', translationVi: 'Tôi rất khỏe, còn bạn thì sao?' },
    ],
    negativeExamples: [
      { sentence: '你明天不上班吗？', pronunciation: 'Nǐ míngtiān bú shàngbān ma?', translationVi: 'Ngày mai bạn không đi làm à?' },
    ],
    commonMistakesVi: [
      'Không ghép 吗 vào câu đã có từ để hỏi như 什么, 谁, 哪 (VD: 你叫什么名字吗? là SAI).',
    ],
    exercises: [
      {
        id: 'zh-g-04-q1',
        type: 'multiple_choice',
        question: '我喜欢喝茶，你 ___？',
        options: ['吗', '呢', '是', '的'],
        correctAnswer: '呢',
        explanationVi: '"你呢？" dùng để hỏi ngược lại "còn bạn thì sao?".',
      },
    ],
  },
  {
    id: 'zh-g-05',
    language: 'chinese',
    level: 'HSK 3.0 Level 1',
    hskTag: 'HSK 3.0 Level 1',
    topic: 'Lượng từ (Measure Words)',
    title: 'Lượng từ cơ bản: 个, 本, 杯',
    explanationVi:
      'Giữa số từ (hoặc 这/那/哪) và danh từ trong tiếng Trung bắt buộc phải có lượng từ. 个 (gè) là lượng từ phổ biến nhất cho người/vật chung; 本 (běn) dùng cho sách vở; 杯 (bēi) dùng cho cốc/ly đồ uống.',
    formula: 'Số từ / 这 / 那 + Lượng từ + Danh từ',
    whenToUseVi: 'Mỗi khi đếm số lượng vật hoặc dùng "cái này / cái kia".',
    positiveExamples: [
      { sentence: '一个人', pronunciation: 'yí gè rén', translationVi: 'một người' },
      { sentence: '两本书', pronunciation: 'liǎng běn shū', translationVi: 'hai quyển sách (lưu ý dùng 两 thay vì 二 trước lượng từ)' },
      { sentence: '一杯咖啡', pronunciation: 'yì bēi kāfēi', translationVi: 'một ly cà phê' },
    ],
    negativeExamples: [
      { sentence: 'Sai: 我有三朋友。 -> Đúng: 我有三个朋友。', pronunciation: 'Wǒ yǒu sān gè péngyou.', translationVi: 'Không được bỏ lượng từ 个 giữa 三 và 朋友.' },
    ],
    commonMistakesVi: [
      'Nói "二本书" thay vì "两本书" (khi đếm số lượng "2" trước lượng từ, dùng 两 liǎng).',
    ],
    exercises: [
      {
        id: 'zh-g-05-q1',
        type: 'multiple_choice',
        question: '我想买三 ___ 书。(Tôi muốn mua 3 quyển sách.)',
        options: ['个', '本', '杯', '口'],
        correctAnswer: '本',
        explanationVi: 'Lượng từ chuyên dùng cho sách (书) là 本 (běn).',
      },
    ],
  },
];
