import { ToeicPart, ToeicQuestion } from '../types';
import { MEDIA_ASSETS } from '../constants/media';

export const TOEIC_PARTS_INFO: Array<{
  part: ToeicPart;
  label: string;
  titleVi: string;
  section: 'listening' | 'reading';
  standardCount: number;
  tipVi: string;
}> = [
  { part: 'part1', label: 'Part 1', titleVi: 'Photographs (Mô tả tranh)', section: 'listening', standardCount: 6, tipVi: 'Quan sát kỹ hành động của người và vị trí đồ vật chính; loại đáp án dùng thì tiếp diễn sai.' },
  { part: 'part2', label: 'Part 2', titleVi: 'Question-Response (Hỏi - Đáp)', section: 'listening', standardCount: 25, tipVi: 'Nghe thật kỹ từ để hỏi đầu tiên (Who, Where, When, Why, How).' },
  { part: 'part3', label: 'Part 3', titleVi: 'Conversations (Hội thoại ngắn)', section: 'listening', standardCount: 39, tipVi: 'Đọc trước 3 câu hỏi và từ khóa trong lúc băng đọc hướng dẫn.' },
  { part: 'part4', label: 'Part 4', titleVi: 'Talks (Bài nói ngắn)', section: 'listening', standardCount: 30, tipVi: 'Xác định nhanh người nói là ai và mục đích thông báo/cuộc gọi.' },
  { part: 'part5', label: 'Part 5', titleVi: 'Incomplete Sentences (Điền câu)', section: 'reading', standardCount: 30, tipVi: 'Phân loại câu từ loại vs từ vựng; làm nhanh trong 10–12 phút.' },
  { part: 'part6', label: 'Part 6', titleVi: 'Text Completion (Điền đoạn văn)', section: 'reading', standardCount: 16, tipVi: 'Đọc ngữ cảnh câu trước và câu sau để chọn câu chèn/từ nối chính xác.' },
  { part: 'part7', label: 'Part 7', titleVi: 'Reading Comprehension (Đọc hiểu)', section: 'reading', standardCount: 54, tipVi: 'Đọc câu hỏi trước rồi quét (scan) tên riêng, con số, ngày tháng trong bài.' },
];

export const TOEIC_PRACTICE_QUESTIONS: ToeicQuestion[] = [
  // Part 1
  {
    id: 't-p1-1',
    part: 'part1',
    section: 'listening',
    topic: 'Office Scene',
    imageUrl: MEDIA_ASSETS.sceneOffice,
    audioScript: 'Look at the picture. A: They are standing in an elevator. B: They are reviewing documents at a table. C: The room is completely empty. D: They are painting the wall.',
    question: 'Nghe 4 mô tả và chọn câu mô tả chính xác nhất bức ảnh văn phòng:',
    options: [
      '(A) They are standing in an elevator.',
      '(B) They are reviewing documents at a table.',
      '(C) The room is completely empty.',
      '(D) They are painting the wall.',
    ],
    correctIndex: 1,
    explanationVi: 'Trong ảnh, hai đồng nghiệp đang ngồi tại bàn kính và xem tài liệu biểu đồ cùng nhau -> đáp án B.',
  },
  {
    id: 't-p1-2',
    part: 'part1',
    section: 'listening',
    topic: 'Cafe Scene',
    imageUrl: MEDIA_ASSETS.sceneCafe,
    audioScript: 'Look at the picture. A: A barista is handing a cup to a customer. B: A customer is cooking behind the stove. C: The cafe is closed for repairs. D: Chairs are stacked on the counter.',
    question: 'Nghe 4 mô tả và chọn câu đúng nhất về bức ảnh quán cà phê:',
    options: [
      '(A) A barista is handing a cup to a customer.',
      '(B) A customer is cooking behind the stove.',
      '(C) The cafe is closed for repairs.',
      '(D) Chairs are stacked on the counter.',
    ],
    correctIndex: 0,
    explanationVi: 'Nhân viên pha chế (barista) đang đưa ly cà phê cho khách hàng qua quầy gỗ -> đáp án A.',
  },
  // Part 2
  {
    id: 't-p2-1',
    part: 'part2',
    section: 'listening',
    topic: 'Schedule',
    audioScript: 'When is the quarterly budget report due?',
    question: 'Câu hỏi: "When is the quarterly budget report due?" — Chọn câu trả lời phù hợp:',
    options: [
      '(A) By five o’clock this Friday.',
      '(B) In the main conference room.',
      '(C) Yes, Mr. Sato prepared it.',
      '(D) About two hundred dollars.',
    ],
    correctIndex: 0,
    explanationVi: 'Câu hỏi bắt đầu bằng "When" (khi nào) nên cần đáp án chỉ thời gian -> (A).',
  },
  {
    id: 't-p2-2',
    part: 'part2',
    section: 'listening',
    topic: 'Location',
    audioScript: 'Where can I find extra printer paper?',
    question: 'Câu hỏi: "Where can I find extra printer paper?" — Chọn câu trả lời phù hợp:',
    options: [
      '(A) Next Tuesday morning.',
      '(B) In the supply cabinet down the hall.',
      '(C) Because the printer stopped working.',
      '(D) No, I already printed ten copies.',
    ],
    correctIndex: 1,
    explanationVi: 'Câu hỏi "Where" (ở đâu) tương ứng với vị trí "In the supply cabinet" -> (B).',
  },
  // Part 3
  {
    id: 't-p3-1',
    part: 'part3',
    section: 'listening',
    topic: 'Meeting Reschedule',
    audioScript: 'Woman: Hi Mark, could we move our client call from 2 PM to 4 PM today? I have a dentist appointment at 1:30. Man: Sure, 4 PM works for me. I will send an updated calendar invite right away.',
    question: 'Why does the woman want to reschedule the call?',
    options: [
      'She is traveling to another city.',
      'She has a dental appointment.',
      'Her laptop is being repaired.',
      'The client canceled the project.',
    ],
    correctIndex: 1,
    explanationVi: 'Người phụ nữ nói rõ: "I have a dentist appointment at 1:30." -> đáp án B.',
  },
  {
    id: 't-p3-2',
    part: 'part3',
    section: 'listening',
    topic: 'Meeting Reschedule',
    audioScript: 'Man: Sure, 4 PM works for me. I will send an updated calendar invite right away.',
    question: 'What will the man do next?',
    options: [
      'Call the dentist office.',
      'Send an updated calendar invite.',
      'Write a paper report.',
      'Book a flight ticket.',
    ],
    correctIndex: 1,
    explanationVi: 'Người đàn ông nói: "I will send an updated calendar invite right away." -> đáp án B.',
  },
  // Part 4
  {
    id: 't-p4-1',
    part: 'part4',
    section: 'listening',
    topic: 'Announcement',
    audioScript: 'Attention passengers: Flight 204 to Singapore will now depart from Gate 12 instead of Gate 8. Boarding will begin in approximately twenty minutes. Please have your passport and boarding pass ready.',
    question: 'What change is announced for Flight 204?',
    options: [
      'The destination has changed.',
      'The flight is canceled.',
      'The departure gate has changed to Gate 12.',
      'Passengers must check in tomorrow.',
    ],
    correctIndex: 2,
    explanationVi: 'Thông báo nói chuyến bay sẽ khởi hành từ Gate 12 thay vì Gate 8 -> đáp án C.',
  },
  {
    id: 't-p4-2',
    part: 'part4',
    section: 'listening',
    topic: 'Voicemail',
    audioScript: 'Hello, this is Anna from GreenLeaf Office Supplies calling to confirm your order of ten desk lamps. The delivery truck will arrive tomorrow between 9 AM and noon.',
    question: 'When will the order be delivered?',
    options: [
      'This evening.',
      'Tomorrow morning between 9 AM and noon.',
      'Next Friday afternoon.',
      'On Monday morning.',
    ],
    correctIndex: 1,
    explanationVi: 'Nội dung ghi âm nêu rõ: "tomorrow between 9 AM and noon." -> đáp án B.',
  },
  // Part 5
  {
    id: 't-p5-1',
    part: 'part5',
    section: 'reading',
    topic: 'Parts of Speech',
    question: 'Ms. Nguyen explained the new software policy very ___ during the workshop.',
    options: ['clear', 'clearly', 'clarity', 'clearing'],
    correctIndex: 1,
    explanationVi: 'Cần trạng từ "clearly" để bổ nghĩa cho động từ "explained".',
  },
  {
    id: 't-p5-2',
    part: 'part5',
    section: 'reading',
    topic: 'Vocabulary',
    question: 'Customers must keep their original ___ to qualify for a full refund.',
    options: ['receipt', 'recipe', 'region', 'repair'],
    correctIndex: 0,
    explanationVi: '"original receipt" nghĩa là hóa đơn/biên lai gốc để được hoàn tiền.',
  },
  {
    id: 't-p5-3',
    part: 'part5',
    section: 'reading',
    topic: 'Conjunctions',
    question: '___ the conference room was small, every participant found a comfortable seat.',
    options: ['Despite', 'Although', 'Because of', 'During'],
    correctIndex: 1,
    explanationVi: 'Sau chỗ trống là một mệnh đề đầy đủ (S + V) mang nghĩa tương phản -> dùng liên từ "Although".',
  },
  {
    id: 't-p5-4',
    part: 'part5',
    section: 'reading',
    topic: 'Verb Tense',
    question: 'Our design team ___ on this mobile application since last January.',
    options: ['works', 'worked', 'has worked', 'will work'],
    correctIndex: 2,
    explanationVi: 'Dấu hiệu "since last January" chỉ hành động kéo dài từ quá khứ đến hiện tại -> dùng hiện tại hoàn thành "has worked".',
  },
  {
    id: 't-p5-5',
    part: 'part5',
    section: 'reading',
    topic: 'Prepositions',
    question: 'All project proposals must be submitted ___ 5:00 PM on Thursday.',
    options: ['by', 'at', 'in', 'since'],
    correctIndex: 0,
    explanationVi: '"by + mốc thời gian" mang nghĩa trước/chậm nhất vào hạn chót đó.',
  },
  {
    id: 't-p5-6',
    part: 'part5',
    section: 'reading',
    topic: 'Word Family (Noun)',
    question: 'Please send the revised schedule to all ___ before noon.',
    options: ['attend', 'attendees', 'attending', 'attended'],
    correctIndex: 1,
    explanationVi: 'Sau “all” cần danh từ số nhiều chỉ người tham dự → attendees.',
  },
  {
    id: 't-p5-7',
    part: 'part5',
    section: 'reading',
    topic: 'Word Family (Noun)',
    question: 'Every new ___ receives a handbook on day one.',
    options: ['employ', 'employee', 'employing', 'employment'],
    correctIndex: 1,
    explanationVi: 'Sau “Every new” cần danh từ chỉ nhân viên/người lao động → employee.',
  },
  // Part 6
  {
    id: 't-p6-1',
    part: 'part6',
    section: 'reading',
    topic: 'Internal Memo',
    passageTitle: 'Memo: Office Maintenance',
    passage: 'Dear Staff,\n\nPlease be advised that the parking garage will undergo routine cleaning this Saturday. ___. Employees who plan to work over the weekend are encouraged to use the public lot on Oak Street.\n\nThank you for your cooperation.',
    question: 'Chọn câu phù hợp nhất điền vào chỗ trống trong thông báo:',
    options: [
      'As a result, the garage will be closed from 6 AM to 6 PM.',
      'We recently hired two new receptionists.',
      'Lunch will be served in the cafeteria daily.',
      'The invoice was paid last week.',
    ],
    correctIndex: 0,
    explanationVi: 'Câu trước nói gara sẽ vệ sinh bảo trì, câu sau khuyên nhân viên đỗ xe ở bãi công cộng -> câu nối hợp lý nhất là gara sẽ đóng cửa.',
  },
  {
    id: 't-p6-2',
    part: 'part6',
    section: 'reading',
    topic: 'Customer Email',
    passageTitle: 'Email: Order Confirmation',
    passage: 'Thank you for shopping with Horizon Books. Your order #4821 has been ___ and is scheduled to arrive within three business days.',
    question: 'Chọn từ đúng điền vào chỗ trống:',
    options: ['shipped', 'shipping', 'ships', 'shipment'],
    correctIndex: 0,
    explanationVi: 'Cấu trúc bị động hiện tại hoàn thành: has been + V3/V-ed -> "has been shipped" (đã được giao đi).',
  },
  // Part 7
  {
    id: 't-p7-1',
    part: 'part7',
    section: 'reading',
    topic: 'Email Notice',
    passageTitle: 'Subject: Annual Training Session',
    passage: 'To: All Department Leads\nFrom: HR Office\nDate: March 10\n\nThis year’s leadership training session will take place on April 4 at the Riverside Hotel. Attendance is mandatory for new managers hired after October. Please confirm your meal preference on the internal portal no later than March 25.',
    question: 'What is the deadline for selecting a meal preference?',
    options: ['March 10', 'March 25', 'April 4', 'October 1'],
    correctIndex: 1,
    explanationVi: 'Email ghi rõ: "confirm your meal preference on the internal portal no later than March 25." -> đáp án B.',
  },
  {
    id: 't-p7-2',
    part: 'part7',
    section: 'reading',
    topic: 'Email Notice',
    passageTitle: 'Subject: Annual Training Session',
    passage: 'To: All Department Leads\nFrom: HR Office\nDate: March 10\n\nThis year’s leadership training session will take place on April 4 at the Riverside Hotel. Attendance is mandatory for new managers hired after October. Please confirm your meal preference on the internal portal no later than March 25.',
    question: 'Who is required to attend the training session?',
    options: [
      'Only hotel staff.',
      'All university interns.',
      'New managers hired after October.',
      'Clients from Riverside.',
    ],
    correctIndex: 2,
    explanationVi: 'Đoạn văn nêu: "Attendance is mandatory for new managers hired after October." -> đáp án C.',
  },
];

/**
 * Generates a full 200-question Listening (100) + Reading (100) mock test
 * using original LINGO ZERO question templates so the timer, 200-slot answer sheet,
 * and automatic scaled scoring work realistically without copyrighted content.
 */
export function buildFullToeicMockTest(): ToeicQuestion[] {
  const byPart: Record<ToeicPart, ToeicQuestion[]> = {
    part1: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part1'),
    part2: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part2'),
    part3: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part3'),
    part4: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part4'),
    part5: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part5'),
    part6: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part6'),
    part7: TOEIC_PRACTICE_QUESTIONS.filter((q) => q.part === 'part7'),
  };

  const result: ToeicQuestion[] = [];
  for (const info of TOEIC_PARTS_INFO) {
    const pool = byPart[info.part];
    for (let i = 0; i < info.standardCount; i++) {
      const base = pool[i % pool.length];
      result.push({
        ...base,
        id: `mock-${info.part}-${i + 1}`,
        question: i < pool.length ? base.question : `[Set ${Math.floor(i / pool.length) + 1}] ${base.question}`,
      });
    }
  }
  return result;
}

export function estimateToeicSectionScore(correct: number, total: number = 100): number {
  if (total <= 0) return 5;
  const ratio = Math.max(0, Math.min(1, correct / total));
  const raw = Math.round((5 + ratio * 490) / 5) * 5;
  return Math.max(5, Math.min(495, raw));
}
