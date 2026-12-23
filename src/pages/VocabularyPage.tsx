import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Star,
  Edit2,
  Trash2,
  RotateCcw,
  Shuffle,
  Check,
  X,
} from 'lucide-react';
import { Language, SM2Quality, VocabItem, VocabStatus } from '../types';
import { AudioButton } from '../components/AudioButton';
import { ConfirmModal } from '../components/ConfirmModal';
import { isVocabDue, previewNextIntervalLabel } from '../utils/sm2';

interface VocabularyPageProps {
  vocab: VocabItem[];
  audioRate: number;
  onAddVocab: (item: Omit<VocabItem, 'id' | 'status' | 'repetitions' | 'intervalDays' | 'easeFactor' | 'nextReviewDate'>) => void;
  onUpdateVocab: (id: string, updates: Partial<VocabItem>) => void;
  onDeleteVocab: (id: string) => void;
  onReviewSM2: (id: string, quality: SM2Quality) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type TabMode = 'library' | 'flashcards' | 'review' | 'quiz';

export function VocabularyPage({
  vocab,
  audioRate,
  onAddVocab,
  onUpdateVocab,
  onDeleteVocab,
  onReviewSM2,
  onNotify,
}: VocabularyPageProps) {
  const [tab, setTab] = useState<TabMode>('library');
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | VocabStatus | 'favorite'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [randomOrder, setRandomOrder] = useState(false);

  // Add/Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VocabItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VocabItem | null>(null);

  const [formLanguage, setFormLanguage] = useState<Language>('english');
  const [formWord, setFormWord] = useState('');
  const [formPronunciation, setFormPronunciation] = useState('');
  const [formPos, setFormPos] = useState('noun');
  const [formMeaningVi, setFormMeaningVi] = useState('');
  const [formExample, setFormExample] = useState('');
  const [formExampleVi, setFormExampleVi] = useState('');
  const [formTopic, setFormTopic] = useState('General');
  const [formLevel, setFormLevel] = useState('A0');
  const [formNotes, setFormNotes] = useState('');

  // Quick vocab quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const topics = useMemo(() => Array.from(new Set(vocab.map((v) => v.topic))).sort(), [vocab]);

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocab.filter((item) => {
      if (langFilter !== 'all' && item.language !== langFilter) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (statusFilter === 'favorite' && !item.favorite) return false;
      if (statusFilter !== 'all' && statusFilter !== 'favorite' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q) ||
        item.pronunciation.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });
  }, [vocab, search, langFilter, statusFilter, topicFilter]);

  const dueQueue = useMemo(() => {
    const list = vocab.filter((v) => isVocabDue(v) && (langFilter === 'all' || v.language === langFilter));
    return list;
  }, [vocab, langFilter]);

  const flashcardDeck = useMemo(() => {
    const base = tab === 'review' ? dueQueue : filteredVocab;
    if (!randomOrder) return base;
    return [...base].sort((a, b) => a.word.localeCompare(b.word) * (a.id.charCodeAt(a.id.length - 1) % 2 === 0 ? 1 : -1));
  }, [tab, dueQueue, filteredVocab, randomOrder]);

  const activeCard = flashcardDeck[cardIndex % Math.max(1, flashcardDeck.length)] || null;

  const quizPool = useMemo(() => {
    const base = filteredVocab.length >= 4 ? filteredVocab : vocab;
    return base.slice(0, 8);
  }, [filteredVocab, vocab]);

  const activeQuizWord = quizPool[quizIdx];
  const quizOptions = useMemo(() => {
    if (!activeQuizWord) return [];
    const others = vocab
      .filter((v) => v.id !== activeQuizWord.id && v.language === activeQuizWord.language)
      .slice(0, 20);
    const distractors: string[] = [];
    for (let i = 0; i < others.length && distractors.length < 3; i++) {
      const m = others[(quizIdx + i * 3) % others.length].meaningVi;
      if (m !== activeQuizWord.meaningVi && !distractors.includes(m)) {
        distractors.push(m);
      }
    }
    return [activeQuizWord.meaningVi, ...distractors].sort((a, b) => a.localeCompare(b));
  }, [activeQuizWord, vocab, quizIdx]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormLanguage('english');
    setFormWord('');
    setFormPronunciation('');
    setFormPos('noun');
    setFormMeaningVi('');
    setFormExample('');
    setFormExampleVi('');
    setFormTopic('Personal');
    setFormLevel('A0');
    setFormNotes('');
    setEditorOpen(true);
  };

  const openEditModal = (item: VocabItem) => {
    setEditingItem(item);
    setFormLanguage(item.language);
    setFormWord(item.word);
    setFormPronunciation(item.pronunciation);
    setFormPos(item.partOfSpeech);
    setFormMeaningVi(item.meaningVi);
    setFormExample(item.example);
    setFormExampleVi(item.exampleTranslationVi);
    setFormTopic(item.topic);
    setFormLevel(item.level);
    setFormNotes(item.notes || '');
    setEditorOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formWord.trim() || !formMeaningVi.trim()) {
      onNotify('error', 'Vui lòng nhập từ vựng và nghĩa tiếng Việt.');
      return;
    }
    if (editingItem) {
      onUpdateVocab(editingItem.id, {
        language: formLanguage,
        word: formWord.trim(),
        pronunciation: formPronunciation.trim(),
        partOfSpeech: formPos.trim() || 'noun',
        meaningVi: formMeaningVi.trim(),
        example: formExample.trim(),
        exampleTranslationVi: formExampleVi.trim(),
        topic: formTopic.trim() || 'General',
        level: formLevel.trim() || (formLanguage === 'chinese' ? 'HSK 3.0 Level 1' : 'A0'),
        notes: formNotes.trim(),
      });
      onNotify('success', 'Đã cập nhật từ vựng.');
    } else {
      onAddVocab({
        language: formLanguage,
        word: formWord.trim(),
        pronunciation: formPronunciation.trim(),
        partOfSpeech: formPos.trim() || 'noun',
        meaningVi: formMeaningVi.trim(),
        example: formExample.trim(),
        exampleTranslationVi: formExampleVi.trim(),
        topic: formTopic.trim() || 'Personal',
        level: formLevel.trim() || (formLanguage === 'chinese' ? 'HSK 3.0 Level 1' : 'A0'),
        notes: formNotes.trim(),
        isCustom: true,
      });
      onNotify('success', 'Đã thêm từ vựng mới vào kho cá nhân.');
    }
    setEditorOpen(false);
  };

  const handleSM2Choice = (quality: SM2Quality) => {
    if (!activeCard) return;
    onReviewSM2(activeCard.id, quality);
    setFlipped(false);
    setCardIndex((prev) => (tab === 'review' ? 0 : (prev + 1) % Math.max(1, flashcardDeck.length)));
  };

  const masteredCount = vocab.filter((v) => v.status === 'mastered').length;

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Kho Từ Vựng & Flashcards (SM-2)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Tổng: {vocab.length} từ · Đã thuộc: {masteredCount} · Cần ôn hôm nay: {dueQueue.length}
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Thêm từ mới
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          {([
            ['library', 'Danh sách từ'],
            ['flashcards', 'Flashcards'],
            ['review', `Ôn tập SM-2 (${dueQueue.length})`],
            ['quiz', 'Kiểm tra nhanh'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setCardIndex(0);
                setFlipped(false);
                if (id === 'quiz') {
                  setQuizIdx(0);
                  setQuizSelected(null);
                  setQuizScore(0);
                  setQuizDone(false);
                }
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Lọc ngôn ngữ"
            value={langFilter}
            onChange={(e) => {
              setLangFilter(e.target.value as 'all' | Language);
              setCardIndex(0);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Tất cả ngôn ngữ</option>
            <option value="english">English</option>
            <option value="chinese">Chinese (HSK 3.0)</option>
          </select>
        </div>
      </div>

      {/* TAB 1: Library */}
      {tab === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm từ, chữ Hán, Pinyin, IPA hoặc nghĩa tiếng Việt..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-[#101C2E] dark:text-white"
              />
            </div>
            <select
              aria-label="Lọc chủ đề"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-[#101C2E] dark:text-slate-200"
            >
              <option value="all">Tất cả chủ đề</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              aria-label="Lọc trạng thái"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | VocabStatus | 'favorite')}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-[#101C2E] dark:text-slate-200"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="new">Mới</option>
              <option value="learning">Đang học</option>
              <option value="review">Đang ôn</option>
              <option value="mastered">Đã thuộc</option>
              <option value="favorite">Yêu thích</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101C2E]">
            {filteredVocab.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                Không tìm thấy từ vựng phù hợp. Thử đổi bộ lọc hoặc thêm từ mới.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Từ / Chữ Hán</th>
                    <th className="px-4 py-3 font-medium">Phát âm & Loại</th>
                    <th className="px-4 py-3 font-medium">Nghĩa & Ví dụ</th>
                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredVocab.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3.5 align-top">
                        <p className={`font-semibold text-[#0F1E36] dark:text-white ${item.language === 'chinese' ? 'font-zh text-lg' : 'text-sm'}`}>
                          {item.word}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.language === 'chinese' ? 'ZH' : 'EN'} · {item.level} · {item.topic}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs text-slate-600 dark:text-slate-300">{item.pronunciation || '—'}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{item.partOfSpeech}</p>
                      </td>
                      <td className="max-w-sm px-4 py-3.5 align-top">
                        <p className="font-medium text-[#0F1E36] dark:text-slate-100">{item.meaningVi}</p>
                        {item.example && (
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {item.example}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateVocab(item.id, {
                              status: item.status === 'mastered' ? 'learning' : 'mastered',
                            })
                          }
                          className="text-xs font-medium text-[#2563EB] hover:underline dark:text-cyan-400 whitespace-nowrap"
                        >
                          {item.status === 'mastered'
                            ? 'Đã thuộc'
                            : item.status === 'review'
                              ? 'Đang ôn'
                              : item.status === 'learning'
                                ? 'Đang học'
                                : 'Mới'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <AudioButton
                            text={item.word}
                            language={item.language}
                            rate={audioRate}
                            compact
                            onError={(msg) => onNotify('error', msg)}
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateVocab(item.id, { favorite: !item.favorite })}
                            aria-label="Đánh dấu yêu thích"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                item.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label="Chỉnh sửa từ vựng"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label="Xóa từ vựng"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2 & 3: Flashcards & SM-2 Review */}
      {(tab === 'flashcards' || tab === 'review') && (
        <div className="mx-auto max-w-xl space-y-5">
          {!activeCard ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#101C2E]">
              <Check className="mx-auto h-10 w-10 text-emerald-500" />
              <h3 className="mt-3 font-display text-lg font-semibold text-[#0F1E36] dark:text-white">
                {tab === 'review' ? 'Bạn đã ôn hết thẻ cần ôn hôm nay!' : 'Chưa có từ vựng trong bộ lọc này'}
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {tab === 'review'
                  ? 'Các từ đã đánh giá sẽ tự động xuất hiện lại theo lịch lặp lại ngắt quãng SM-2.'
                  : 'Hãy chuyển sang danh sách từ để thêm hoặc điều chỉnh bộ lọc.'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  Thẻ {(cardIndex % flashcardDeck.length) + 1} / {flashcardDeck.length} · {activeCard.level}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRandomOrder((r) => !r);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                    randomOrder
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Ngẫu nhiên
                </button>
              </div>

              <div
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                aria-label="Lật thẻ từ vựng"
                className="perspective-1000 h-72 w-full cursor-pointer select-none"
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-transform duration-300 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#101C2E]">
                    <p className="text-xs text-slate-400">
                      {activeCard.language === 'chinese' ? 'Tiếng Trung (HSK 3.0)' : 'Tiếng Anh'} · {activeCard.topic}
                    </p>
                    <p className={`mt-4 font-display text-4xl font-bold text-[#0F1E36] dark:text-white ${activeCard.language === 'chinese' ? 'font-zh text-5xl' : ''}`}>
                      {activeCard.word}
                    </p>
                    <p className="mt-2 font-mono text-sm text-slate-500 dark:text-slate-400">
                      {activeCard.pronunciation}
                    </p>
                    <div className="mt-5">
                      <AudioButton
                        text={activeCard.word}
                        language={activeCard.language}
                        rate={audioRate}
                        label="Nghe phát âm"
                        onError={(msg) => onNotify('error', msg)}
                      />
                    </div>
                    <p className="mt-6 text-xs text-slate-400">Chạm hoặc nhấn Space để xem nghĩa</p>
                  </div>

                  {/* Back */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#2563EB]/40 bg-blue-50/40 p-8 text-center dark:border-blue-500/40 dark:bg-[#132238]">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{activeCard.partOfSpeech}</p>
                    <p className="mt-2 font-display text-2xl font-bold text-[#0F1E36] dark:text-white">
                      {activeCard.meaningVi}
                    </p>
                    {activeCard.example && (
                      <div className="mt-4 max-w-md space-y-1 text-sm">
                        <p className={`font-medium text-[#0F1E36] dark:text-slate-100 ${activeCard.language === 'chinese' ? 'font-zh' : ''}`}>
                          {activeCard.example}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {activeCard.exampleTranslationVi}
                        </p>
                      </div>
                    )}
                    {activeCard.notes && (
                      <p className="mt-3 text-xs italic text-slate-500 dark:text-slate-400">Ghi chú: {activeCard.notes}</p>
                    )}
                  </div>
                </div>
              </div>

              {flipped ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {([
                    ['again', 'Again', 'bg-rose-600 hover:bg-rose-700'],
                    ['hard', 'Hard', 'bg-amber-600 hover:bg-amber-700'],
                    ['good', 'Good', 'bg-[#2563EB] hover:bg-blue-700'],
                    ['easy', 'Easy', 'bg-emerald-600 hover:bg-emerald-700'],
                  ] as const).map(([q, label, cls]) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSM2Choice(q)}
                      className={`flex flex-col items-center rounded-xl py-2.5 text-white transition-colors ${cls}`}
                    >
                      <span className="text-sm font-semibold">{label}</span>
                      <span className="text-[11px] opacity-85">{previewNextIntervalLabel(activeCard, q)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="flex-1 rounded-xl bg-[#0F1E36] py-3 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB] dark:hover:bg-blue-700"
                  >
                    Hiện đáp án
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardIndex((prev) => (prev + 1) % flashcardDeck.length);
                      setFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Bỏ qua
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 4: Vocab Quick Quiz */}
      {tab === 'quiz' && (
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          {quizDone ? (
            <div className="py-6 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">Hoàn thành kiểm tra từ vựng</p>
              <p className="mt-2 font-display text-4xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
                {quizScore} / {quizPool.length}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(0);
                  setQuizSelected(null);
                  setQuizScore(0);
                  setQuizDone(false);
                }}
                className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Làm lại
              </button>
            </div>
          ) : activeQuizWord ? (
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Câu {quizIdx + 1} / {quizPool.length}</span>
                <span>Điểm: {quizScore}</span>
              </div>
              <p className={`mt-5 text-center font-display text-3xl font-bold text-[#0F1E36] dark:text-white ${activeQuizWord.language === 'chinese' ? 'font-zh text-4xl' : ''}`}>
                {activeQuizWord.word}
              </p>
              <p className="mt-1 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
                {activeQuizWord.pronunciation}
              </p>
              <div className="mt-6 grid grid-cols-1 gap-2.5">
                {quizOptions.map((opt) => {
                  const chosen = quizSelected !== null;
                  const isCorrectOpt = opt === activeQuizWord.meaningVi;
                  const isUserOpt = opt === quizSelected;
                  let cls = 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800';
                  if (chosen) {
                    if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                    else if (isUserOpt) cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={chosen}
                      onClick={() => {
                        setQuizSelected(opt);
                        if (opt === activeQuizWord.meaningVi) {
                          setQuizScore((s) => s + 1);
                        }
                      }}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSelected && (
                <button
                  type="button"
                  onClick={() => {
                    if (quizIdx + 1 >= quizPool.length) {
                      setQuizDone(true);
                    } else {
                      setQuizIdx((i) => i + 1);
                      setQuizSelected(null);
                    }
                  }}
                  className="mt-5 w-full rounded-xl bg-[#0F1E36] py-2.5 text-sm font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB]"
                >
                  {quizIdx + 1 >= quizPool.length ? 'Xem kết quả' : 'Câu tiếp theo'}
                </button>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Add / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveForm}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-[#132238]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#0F1E36] dark:text-white">
                {editingItem ? 'Chỉnh sửa từ vựng' : 'Thêm từ vựng mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Ngôn ngữ
                <select
                  value={formLanguage}
                  onChange={(e) => setFormLanguage(e.target.value as Language)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="english">English</option>
                  <option value="chinese">Chinese (HSK 3.0)</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Từ loại
                <input
                  type="text"
                  value={formPos}
                  onChange={(e) => setFormPos(e.target.value)}
                  placeholder="noun, verb, adj..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2">
                Từ vựng / Chữ Hán Giản thể *
                <input
                  type="text"
                  required
                  value={formWord}
                  onChange={(e) => setFormWord(e.target.value)}
                  placeholder={formLanguage === 'chinese' ? 'Ví dụ: 咖啡' : 'Ví dụ: schedule'}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {formLanguage === 'chinese' ? 'Pinyin' : 'IPA'}
                <input
                  type="text"
                  value={formPronunciation}
                  onChange={(e) => setFormPronunciation(e.target.value)}
                  placeholder={formLanguage === 'chinese' ? 'kā fēi' : '/ˈskedʒuːl/'}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Nghĩa tiếng Việt *
                <input
                  type="text"
                  required
                  value={formMeaningVi}
                  onChange={(e) => setFormMeaningVi(e.target.value)}
                  placeholder="cà phê / lịch trình"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Chủ đề
                <input
                  type="text"
                  value={formTopic}
                  onChange={(e) => setFormTopic(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Trình độ
                <input
                  type="text"
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2">
                Câu ví dụ
                <input
                  type="text"
                  value={formExample}
                  onChange={(e) => setFormExample(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2">
                Bản dịch câu ví dụ
                <input
                  type="text"
                  value={formExampleVi}
                  onChange={(e) => setFormExampleVi(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2">
                Ghi chú cá nhân
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Lưu từ vựng
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Xóa từ vựng?"
        description={`Bạn có chắc muốn xóa "${deleteTarget?.word || ''}" khỏi kho từ vựng của bạn?`}
        confirmLabel="Xóa"
        danger
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteVocab(deleteTarget.id);
            onNotify('success', 'Đã xóa từ vựng.');
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
