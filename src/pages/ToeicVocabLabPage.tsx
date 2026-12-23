import { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Headphones,
  Box,
  Layers,
  Shuffle,
  RotateCcw,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  DICTATION_SENTENCES,
  TOEIC_LAB_WORDS,
  TOEIC_LEARNING_METHODS,
  ToeicLabWord,
  VR_ROOMS,
  VRRoomId,
} from '../data/toeicVocabLabData';
import { ToeicVRRoom } from '../components/vr/ToeicVRRoom';
import { AudioButton } from '../components/AudioButton';
import { formatTimer } from '../utils/format';

interface ToeicVocabLabPageProps {
  audioRate: number;
  savedWordTexts: Set<string>;
  onSaveWordToBank: (word: ToeicLabWord) => void;
  onSaveWordsBatch: (words: ToeicLabWord[]) => void;
  onLogPractice: (title: string, minutesSpent: number) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type LabTab = 'vr' | 'visual' | 'dictation' | 'match';

interface MatchTile {
  key: string;
  wordId: string;
  side: 'en' | 'vi';
  label: string;
}

interface DictationDiffToken {
  expected: string;
  typed: string | null;
  status: 'correct' | 'wrong' | 'missing';
}

const MATCH_BEST_KEY = 'lingo_zero_toeic_match_best_s';

function normalizeWord(token: string): string {
  return token
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
}

function buildDictationDiff(expectedText: string, typedText: string): {
  tokens: DictationDiffToken[];
  accuracy: number;
  extraWords: string[];
} {
  const expectedWords = expectedText.trim().split(/\s+/).filter(Boolean);
  const typedWords = typedText.trim().split(/\s+/).filter(Boolean);

  let correctCount = 0;
  const tokens: DictationDiffToken[] = expectedWords.map((exp, idx) => {
    const rawTyped = typedWords[idx] ?? null;
    if (!rawTyped) {
      return { expected: exp, typed: null, status: 'missing' };
    }
    const isMatch = normalizeWord(exp) === normalizeWord(rawTyped);
    if (isMatch) correctCount += 1;
    return {
      expected: exp,
      typed: rawTyped,
      status: isMatch ? 'correct' : 'wrong',
    };
  });

  const extraWords = typedWords.length > expectedWords.length ? typedWords.slice(expectedWords.length) : [];
  const accuracy = expectedWords.length > 0 ? Math.round((correctCount / expectedWords.length) * 100) : 0;

  return { tokens, accuracy, extraWords };
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ToeicVocabLabPage({
  audioRate,
  savedWordTexts,
  onSaveWordToBank,
  onSaveWordsBatch,
  onLogPractice,
  onNotify,
}: ToeicVocabLabPageProps) {
  const [tab, setTab] = useState<LabTab>('vr');

  // Visual cards filters
  const [roomFilter, setRoomFilter] = useState<'all' | VRRoomId>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Dictation state
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictChecked, setDictChecked] = useState(false);
  const [dictCompletedIds, setDictCompletedIds] = useState<string[]>([]);

  // Match game state
  const [matchRoundSeed, setMatchRoundSeed] = useState(0);
  const [matchRoomFilter, setMatchRoomFilter] = useState<'all' | VRRoomId>('all');
  const [matchPhase, setMatchPhase] = useState<'playing' | 'done'>('playing');
  const [matchSelectedKey, setMatchSelectedKey] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairKeys, setWrongPairKeys] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchSeconds, setMatchSeconds] = useState(0);
  const [bestMatchSeconds, setBestMatchSeconds] = useState<number | null>(() => {
    try {
      const saved = window.localStorage.getItem(MATCH_BEST_KEY);
      if (!saved) return null;
      const num = Number(saved);
      return Number.isFinite(num) && num > 0 ? num : null;
    } catch {
      return null;
    }
  });

  // Visual cards list
  const filteredWords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return TOEIC_LAB_WORDS.filter((w) => {
      if (roomFilter !== 'all' && w.roomId !== roomFilter) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaningVi.toLowerCase().includes(q) ||
        w.topic.toLowerCase().includes(q) ||
        w.objectLabelVi.toLowerCase().includes(q)
      );
    });
  }, [roomFilter, searchTerm]);

  // Dictation active item & diff
  const activeDictation = DICTATION_SENTENCES[dictIdx] || DICTATION_SENTENCES[0];
  const dictationResult = useMemo(
    () => (dictChecked ? buildDictationDiff(activeDictation.text, dictInput) : null),
    [dictChecked, activeDictation.text, dictInput]
  );

  // Match game tiles
  const matchWords = useMemo(() => {
    const pool = matchRoomFilter === 'all' ? TOEIC_LAB_WORDS : TOEIC_LAB_WORDS.filter((w) => w.roomId === matchRoomFilter);
    return shuffleArray(pool).slice(0, Math.min(6, pool.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchRoomFilter, matchRoundSeed]);

  const matchTiles = useMemo<{ left: MatchTile[]; right: MatchTile[] }>(() => {
    const left = shuffleArray(
      matchWords.map((w) => ({
        key: `en-${w.id}`,
        wordId: w.id,
        side: 'en' as const,
        label: w.word,
      }))
    );
    const right = shuffleArray(
      matchWords.map((w) => ({
        key: `vi-${w.id}`,
        wordId: w.id,
        side: 'vi' as const,
        label: w.meaningVi,
      }))
    );
    return { left, right };
  }, [matchWords]);

  useEffect(() => {
    if (tab !== 'match' || matchPhase !== 'playing') return;
    const timer = window.setInterval(() => setMatchSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [tab, matchPhase]);

  const resetMatchGame = (nextRoom?: 'all' | VRRoomId) => {
    if (nextRoom) setMatchRoomFilter(nextRoom);
    setMatchRoundSeed((n) => n + 1);
    setMatchSelectedKey(null);
    setMatchedIds([]);
    setWrongPairKeys([]);
    setMatchMistakes(0);
    setMatchSeconds(0);
    setMatchPhase('playing');
  };

  const handleTileClick = (tile: MatchTile) => {
    if (matchPhase !== 'playing' || matchedIds.includes(tile.wordId)) return;

    if (!matchSelectedKey) {
      setMatchSelectedKey(tile.key);
      return;
    }

    if (matchSelectedKey === tile.key) {
      setMatchSelectedKey(null);
      return;
    }

    const firstSide = matchSelectedKey.startsWith('en-') ? 'en' : 'vi';
    const firstWordId = matchSelectedKey.slice(3);

    // If clicking same side, switch selection
    if (firstSide === tile.side) {
      setMatchSelectedKey(tile.key);
      return;
    }

    if (firstWordId === tile.wordId) {
      const nextMatched = [...matchedIds, tile.wordId];
      setMatchedIds(nextMatched);
      setMatchSelectedKey(null);
      setWrongPairKeys([]);

      if (nextMatched.length === matchWords.length) {
        setMatchPhase('done');
        const elapsed = Math.max(1, matchSeconds);
        if (bestMatchSeconds === null || elapsed < bestMatchSeconds) {
          setBestMatchSeconds(elapsed);
          try {
            window.localStorage.setItem(MATCH_BEST_KEY, String(elapsed));
          } catch {
            // ignore storage errors
          }
        }
        onLogPractice(`Ghép thẻ nhanh TOEIC (${matchWords.length} cặp)`, 2);
        onNotify('success', `Hoàn thành ghép ${matchWords.length} cặp từ trong ${formatTimer(elapsed)}!`);
      }
    } else {
      const pair = [matchSelectedKey, tile.key];
      setWrongPairKeys(pair);
      setMatchMistakes((m) => m + 1);
      setMatchSelectedKey(null);
      window.setTimeout(() => {
        setWrongPairKeys((curr) => (curr[0] === pair[0] && curr[1] === pair[1] ? [] : curr));
      }, 480);
    }
  };

  const handleCheckDictation = () => {
    if (!dictInput.trim()) {
      onNotify('info', 'Hãy nghe audio và gõ lại câu trước khi kiểm tra.');
      return;
    }
    setDictChecked(true);
    const diff = buildDictationDiff(activeDictation.text, dictInput);
    if (!dictCompletedIds.includes(activeDictation.id)) {
      setDictCompletedIds((prev) => [...prev, activeDictation.id]);
      onLogPractice(`Nghe chép TOEIC: ${activeDictation.topic}`, 2);
    }
    if (diff.accuracy === 100 && diff.extraWords.length === 0) {
      onNotify('success', 'Chính xác tuyệt đối! Tai nghe của bạn rất tốt.');
    } else {
      onNotify('info', `Độ chính xác ${diff.accuracy}%. Xem chi tiết từng từ ở bên dưới.`);
    }
  };

  const handleSaveAllInView = () => {
    onSaveWordsBatch(filteredWords);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] xl:flex-row xl:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Phòng Thực Tế Ảo 3D & Từ Vựng (EN · 中文)
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-sky-100/75">
            5 phòng thực tế ảo 3D song ngữ (Văn phòng, Sân bay, Phòng họp, Quán trà sữa 咖啡馆, Siêu thị 超市), gia đình từ Part 5, nghe chép kiểu Study4 và ghép thẻ tính giờ kiểu Quizlet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              ['vr', 'Phòng 3D VR', Box],
              ['visual', 'Thẻ Trực Quan', Layers],
              ['dictation', 'Nghe Chép', Headphones],
              ['match', 'Ghép Thẻ Nhanh', Shuffle],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-[#2563EB] dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: 3D VIRTUAL ROOMS */}
      {tab === 'vr' && (
        <ToeicVRRoom
          audioRate={audioRate}
          savedWordTexts={savedWordTexts}
          onSaveWordToBank={onSaveWordToBank}
          onNotify={onNotify}
        />
      )}

      {/* TAB 2: VISUAL CARDS & WORD FAMILY */}
      {tab === 'visual' && (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101C2E] md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRoomFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  roomFilter === 'all'
                    ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0F1E36] dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Tất cả ({TOEIC_LAB_WORDS.length})
              </button>
              {VR_ROOMS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoomFilter(r.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    roomFilter === r.id
                      ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                      : 'bg-slate-100 text-slate-600 hover:text-[#0F1E36] dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {r.titleVi}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm từ, nghĩa, chủ đề..."
                  className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-[#0F1E36] outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveAllInView}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0F1E36] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Lưu tất cả vào SM-2
              </button>
            </div>
          </div>

          {filteredWords.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#101C2E] dark:text-slate-400">
              Không tìm thấy từ vựng phù hợp với từ khóa "{searchTerm}".
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredWords.map((item) => {
                const isSaved = savedWordTexts.has(item.word.toLowerCase());
                const roomMeta = VR_ROOMS.find((r) => r.id === item.roomId);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101C2E]"
                  >
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.objectLabelVi}
                        referrerPolicy="no-referrer"
                        className="h-40 w-full border-b border-slate-100 object-cover dark:border-slate-800"
                      />
                    )}

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {roomMeta?.titleVi} · {item.objectLabelVi} · {item.topic}
                          </p>
                          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                            <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                              {item.word}
                            </h3>
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              {item.ipa}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {item.partOfSpeech}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-[#2563EB] dark:text-cyan-400">
                            {item.meaningVi}
                          </p>
                        </div>

                        <AudioButton
                          text={item.word}
                          language="english"
                          rate={audioRate}
                          compact
                          onError={(m) => onNotify('error', m)}
                        />
                      </div>

                      <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                        <div>
                          <span className="font-semibold text-slate-500 dark:text-slate-400">Gia đình từ: </span>
                          <span className="text-slate-700 dark:text-slate-200">
                            {item.wordFamily.map((f) => `${f.form} (${f.pos})`).join(' · ')}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500 dark:text-slate-400">Cụm từ đi kèm: </span>
                          <span className="text-slate-700 dark:text-slate-200">
                            {item.collocations.join(' · ')}
                          </span>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-[#0F1E36] dark:text-slate-100">{item.example}</p>
                            <AudioButton
                              text={item.example}
                              language="english"
                              rate={audioRate}
                              compact
                              onError={(m) => onNotify('error', m)}
                            />
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">{item.exampleVi}</p>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-[#0F1E36] dark:text-slate-100">Mẹo nhớ: </span>
                          {item.memoryHookVi}
                        </p>
                        <p className="leading-relaxed text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-600 dark:text-slate-300">Lưu ý thi: </span>
                          {item.partTipVi}
                        </p>
                      </div>

                      <div className="mt-4 pt-2">
                        <button
                          type="button"
                          onClick={() => onSaveWordToBank(item)}
                          disabled={isSaved}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                            isSaved
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-[#0F1E36] text-white hover:bg-[#172B4D] dark:bg-[#2563EB]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Đã lưu trong SM-2
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" /> Lưu vào SM-2
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STUDY4-STYLE DICTATION */}
      {tab === 'dictation' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C2E]">
            <h3 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
              Danh sách câu luyện nghe chép
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Đã kiểm tra {dictCompletedIds.length}/{DICTATION_SENTENCES.length} câu
            </p>
            <div className="mt-4 space-y-2">
              {DICTATION_SENTENCES.map((s, idx) => {
                const active = idx === dictIdx;
                const done = dictCompletedIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setDictIdx(idx);
                      setDictInput('');
                      setDictChecked(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-blue-50 font-semibold text-[#0F1E36] dark:bg-blue-950/40 dark:text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      Câu {idx + 1} · {s.topic}
                    </span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E] lg:col-span-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Study4 Dictation · Câu {dictIdx + 1}/{DICTATION_SENTENCES.length} · Chủ đề {activeDictation.topic}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Nghe và gõ lại chính xác câu tiếng Anh
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <AudioButton
                text={activeDictation.text}
                language="english"
                rate={audioRate}
                label="Nghe tốc độ thường"
                onError={(m) => onNotify('error', m)}
              />
              <AudioButton
                text={activeDictation.text}
                language="english"
                rate={0.75}
                label="Nghe chậm (0.75x)"
                onError={(m) => onNotify('error', m)}
              />
            </div>

            <div className="mt-5">
              <label htmlFor="dictation-input" className="sr-only">
                Nhập câu bạn nghe được
              </label>
              <textarea
                id="dictation-input"
                rows={3}
                value={dictInput}
                onChange={(e) => {
                  setDictInput(e.target.value);
                  if (dictChecked) setDictChecked(false);
                }}
                placeholder="Gõ lại câu bạn vừa nghe được (không phân biệt hoa/thường)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-[#0F1E36] outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheckDictation}
                className="rounded-xl bg-[#0F1E36] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#172B4D] dark:bg-[#2563EB]"
              >
                Kiểm tra từng từ
              </button>
              <button
                type="button"
                onClick={() => {
                  setDictInput('');
                  setDictChecked(false);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Làm lại
              </button>
              {dictIdx < DICTATION_SENTENCES.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setDictIdx((i) => i + 1);
                    setDictInput('');
                    setDictChecked(false);
                  }}
                  className="ml-auto rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-medium text-[#2563EB] hover:bg-blue-100 dark:bg-blue-950/50 dark:text-cyan-300"
                >
                  Câu tiếp theo
                </button>
              )}
            </div>

            {dictationResult && (
              <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F1E36] dark:text-white">So sánh từng từ</span>
                  <span className="font-mono font-bold text-[#2563EB] dark:text-cyan-400 tabular-nums">
                    Độ chính xác: {dictationResult.accuracy}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-sm">
                  {dictationResult.tokens.map((tok, i) => (
                    <span
                      key={`${tok.expected}-${i}`}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium ${
                        tok.status === 'correct'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                      }`}
                    >
                      {tok.status === 'correct' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{tok.expected}</span>
                      {tok.status === 'wrong' && tok.typed && (
                        <span className="text-xs line-through opacity-70">({tok.typed})</span>
                      )}
                    </span>
                  ))}
                  {dictationResult.extraWords.map((ew, i) => (
                    <span
                      key={`extra-${i}`}
                      className="rounded-lg bg-slate-200 px-2 py-1 text-xs text-slate-600 line-through dark:bg-slate-700 dark:text-slate-300"
                    >
                      {ew}
                    </span>
                  ))}
                </div>
                <div className="border-t border-slate-200 pt-2.5 text-xs dark:border-slate-700">
                  <p className="text-slate-500 dark:text-slate-400">
                    Đáp án chuẩn: <strong className="text-[#0F1E36] dark:text-white">{activeDictation.text}</strong>
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">Nghĩa: {activeDictation.translationVi}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: QUIZLET-STYLE MATCH GAME */}
      {tab === 'match' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                Ghép Thẻ Nhanh (Match Mode)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chọn 1 từ tiếng Anh ở cột trái và nghĩa tiếng Việt tương ứng ở cột phải.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#2563EB] dark:text-cyan-400">
                <Clock className="h-4 w-4" />
                {formatTimer(matchSeconds)}
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                Đã ghép {matchedIds.length}/{matchWords.length}
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                Sai {matchMistakes}
              </span>
              {bestMatchSeconds !== null && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    Kỷ lục {formatTimer(bestMatchSeconds)}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => resetMatchGame('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  matchRoomFilter === 'all'
                    ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Ngẫu nhiên tất cả
              </button>
              {VR_ROOMS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => resetMatchGame(r.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    matchRoomFilter === r.id
                      ? 'bg-[#0F1E36] text-white dark:bg-[#2563EB]'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {r.titleVi}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => resetMatchGame()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Chơi ván mới
            </button>
          </div>

          {matchPhase === 'done' ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-3 font-display text-2xl font-bold text-[#0F1E36] dark:text-white tabular-nums">
                Hoàn thành trong {formatTimer(matchSeconds)}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                Số lần chọn nhầm: {matchMistakes}
                {bestMatchSeconds !== null ? ` · Kỷ lục tốt nhất: ${formatTimer(bestMatchSeconds)}` : ''}
              </p>
              <button
                type="button"
                onClick={() => resetMatchGame()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Shuffle className="h-4 w-4" />
                Chơi ván tiếp theo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Từ tiếng Anh</p>
                {matchTiles.left.map((tile) => {
                  const matched = matchedIds.includes(tile.wordId);
                  const selected = matchSelectedKey === tile.key;
                  const wrong = wrongPairKeys.includes(tile.key);
                  return (
                    <button
                      key={tile.key}
                      type="button"
                      disabled={matched}
                      onClick={() => handleTileClick(tile)}
                      className={`w-full rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-400'
                          : wrong
                            ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                            : selected
                              ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] shadow-xs dark:bg-blue-950/50 dark:text-white'
                              : 'border-slate-200 bg-white text-[#0F1E36] hover:border-[#2563EB] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100'
                      }`}
                    >
                      {tile.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nghĩa tiếng Việt</p>
                {matchTiles.right.map((tile) => {
                  const matched = matchedIds.includes(tile.wordId);
                  const selected = matchSelectedKey === tile.key;
                  const wrong = wrongPairKeys.includes(tile.key);
                  return (
                    <button
                      key={tile.key}
                      type="button"
                      disabled={matched}
                      onClick={() => handleTileClick(tile)}
                      className={`w-full rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-400'
                          : wrong
                            ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                            : selected
                              ? 'border-[#2563EB] bg-blue-50 text-[#0F1E36] shadow-xs dark:bg-blue-950/50 dark:text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-[#2563EB] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                      }`}
                    >
                      {tile.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Research-Backed Method Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C2E]">
        <div className="mb-4">
          <h3 className="font-display text-base font-semibold text-[#0F1E36] dark:text-white">
            Phương pháp học thực tế được tổng hợp
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Lấy cảm hứng từ 4 nền tảng & giáo trình luyện TOEIC phổ biến nhất để học nhớ lâu, dùng được ngay.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOEIC_LEARNING_METHODS.map((method) => (
            <div
              key={method.source}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-xs font-semibold text-[#2563EB] dark:text-cyan-400">{method.source}</p>
              <h4 className="mt-1 text-sm font-semibold text-[#0F1E36] dark:text-white">{method.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {method.descriptionVi}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
