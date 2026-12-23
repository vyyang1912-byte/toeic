import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { CustomVideoItem } from '../types';
import { CURATED_VIDEOS, CuratedVideo, extractYouTubeId } from '../data/videosData';
import { AudioButton } from '../components/AudioButton';

interface VideoLibraryPageProps {
  audioRate: number;
  watchedVideoIds: string[];
  videoNotes: Record<string, string>;
  customVideos: CustomVideoItem[];
  savedWordTexts: Set<string>;
  onToggleWatched: (videoId: string, title: string, language: 'english' | 'chinese') => void;
  onSaveVideoNote: (videoId: string, note: string) => void;
  onAddCustomVideo: (item: Omit<CustomVideoItem, 'id' | 'addedAt'>) => void;
  onDeleteCustomVideo: (id: string) => void;
  onSaveQuickVocab: (item: {
    language: 'english' | 'chinese';
    word: string;
    pronunciation: string;
    meaningVi: string;
    topic: string;
  }) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

type LangFilter = 'all' | 'english' | 'chinese' | 'toeic';

export function VideoLibraryPage({
  audioRate,
  watchedVideoIds,
  videoNotes,
  customVideos,
  savedWordTexts,
  onToggleWatched,
  onSaveVideoNote,
  onAddCustomVideo,
  onDeleteCustomVideo,
  onSaveQuickVocab,
  onNotify,
}: VideoLibraryPageProps) {
  const [filter, setFilter] = useState<LangFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(CURATED_VIDEOS[0].id);

  // Custom YouTube adder
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newLang, setNewLang] = useState<'english' | 'chinese' | 'toeic'>('english');

  // Local offline video file viewer
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    };
  }, [localVideoUrl]);

  const allVideos = useMemo(() => {
    const mappedCustom: CuratedVideo[] = customVideos.map((c) => ({
      id: c.id,
      youtubeId: c.youtubeId,
      title: c.title,
      channel: 'Video của bạn',
      language: c.language,
      levelTag: 'Tự thêm',
      durationLabel: 'YouTube',
      descriptionVi: 'Video YouTube bạn đã tự lưu để học và ghi chú trực tiếp trong LINGO ZERO.',
      keyVocab: [],
    }));
    return [...mappedCustom, ...CURATED_VIDEOS];
  }, [customVideos]);

  const filteredVideos = useMemo(
    () => allVideos.filter((v) => filter === 'all' || v.language === filter),
    [allVideos, filter]
  );

  const activeVideo =
    allVideos.find((v) => v.id === selectedId) || filteredVideos[0] || CURATED_VIDEOS[0];

  const isCustomActive = customVideos.some((c) => c.id === activeVideo.id);
  const isWatched = watchedVideoIds.includes(activeVideo.id);
  const currentNote = videoNotes[activeVideo.id] || '';

  const handleAddYouTube = (e: React.FormEvent) => {
    e.preventDefault();
    const ytId = extractYouTubeId(newUrl);
    if (!ytId) {
      onNotify('error', 'Link YouTube chưa hợp lệ. Hãy dán link youtube.com/watch?v=... hoặc youtu.be/...');
      return;
    }
    const title = newTitle.trim() || 'Video học ngôn ngữ tự thêm';
    onAddCustomVideo({
      title,
      language: newLang,
      youtubeId: ytId,
    });
    setNewUrl('');
    setNewTitle('');
    onNotify('success', `Đã thêm video "${title}" vào thư viện của bạn.`);
  };

  const handleLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    setLocalVideoName(file.name);
    onNotify('info', `Đang phát file video từ máy: ${file.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-300/20 dark:bg-[#101C2E] lg:flex-row lg:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F1E36] dark:text-white">
            Video Học Tập (EN · 中文 · TOEIC · HSK)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/75">
            Xem trực tiếp bài giảng mất gốc, giải đề HSK 1, dán link YouTube bất kỳ hoặc mở file video từ máy để học kèm ghi chú và từ vựng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-sky-950/70">
          {([
            ['all', `Tất cả (${allVideos.length})`],
            ['english', 'English IPA'],
            ['chinese', 'Pinyin & HSK'],
            ['toeic', 'TOEIC'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap ${
                filter === id
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-sky-500/30 dark:text-white'
                  : 'text-slate-600 hover:text-[#0F1E36] dark:text-sky-200/75 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Player + Notes + List */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Player */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-sky-300/20 dark:bg-[#101C2E]">
            {localVideoUrl ? (
              <div className="relative bg-black">
                <video src={localVideoUrl} controls className="aspect-video w-full bg-black" />
                <div className="flex items-center justify-between border-t border-sky-300/15 bg-[#031020] px-4 py-2 text-xs text-sky-100">
                  <span className="truncate">Đang phát offline: {localVideoName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(localVideoUrl);
                      setLocalVideoUrl(null);
                      setLocalVideoName('');
                    }}
                    className="ml-3 shrink-0 rounded-md border border-sky-300/30 px-2.5 py-1 hover:bg-sky-900/50"
                  >
                    Quay lại YouTube
                  </button>
                </div>
              </div>
            ) : (
              <div className="aspect-video w-full bg-black">
                <iframe
                  key={activeVideo.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            )}

            <div className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500 dark:text-sky-300">
                    {activeVideo.channel} · {activeVideo.levelTag} · {activeVideo.durationLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                    {activeVideo.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-sky-100/75">
                    {activeVideo.descriptionVi}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleWatched(
                        activeVideo.id,
                        activeVideo.title,
                        activeVideo.language === 'chinese' ? 'chinese' : 'english'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                      isWatched
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-[#0F1E36] text-white dark:bg-sky-500 dark:text-[#020B18]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isWatched ? 'Đã xem (+10p)' : 'Đánh dấu đã xem'}
                  </button>
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-sky-300/25 dark:text-sky-100 dark:hover:bg-sky-900/40 whitespace-nowrap"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Mở YouTube
                  </a>
                  {isCustomActive && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCustomVideo(activeVideo.id);
                        setSelectedId(CURATED_VIDEOS[0].id);
                      }}
                      aria-label="Xóa video tự thêm"
                      className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Key Vocabulary inside the video */}
              {activeVideo.keyVocab.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-sky-300/15">
                  <p className="text-xs font-semibold text-slate-500 dark:text-sky-200/75">
                    Từ vựng trọng tâm trong video
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {activeVideo.keyVocab.map((v) => {
                      const saved = savedWordTexts.has(v.term.toLowerCase());
                      return (
                        <div
                          key={v.term}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-sky-300/15 dark:bg-sky-950/45"
                        >
                          <div className="min-w-0">
                            <p className="font-zh text-sm font-bold text-[#0F1E36] dark:text-white truncate">
                              {v.term}
                            </p>
                            <p className="text-[11px] text-sky-600 dark:text-sky-300 truncate">{v.pronunciation}</p>
                            <p className="text-xs text-slate-600 dark:text-sky-100/75 truncate">{v.meaningVi}</p>
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            <AudioButton
                              text={v.term}
                              language={v.lang}
                              rate={audioRate}
                              compact
                              onError={(m) => onNotify('error', m)}
                            />
                            <button
                              type="button"
                              disabled={saved}
                              onClick={() =>
                                onSaveQuickVocab({
                                  language: v.lang,
                                  word: v.term,
                                  pronunciation: v.pronunciation,
                                  meaningVi: v.meaningVi,
                                  topic: activeVideo.levelTag,
                                })
                              }
                              aria-label={`Lưu ${v.term} vào SM-2`}
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs ${
                                saved
                                  ? 'border-emerald-300/40 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#2563EB] dark:border-sky-300/25 dark:bg-sky-900/40 dark:text-sky-100'
                              }`}
                            >
                              {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Personal notes per video */}
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-sky-300/15">
                <label htmlFor="video-note" className="text-xs font-semibold text-slate-500 dark:text-sky-200/75">
                  Ghi chú cá nhân (tự lưu trên trình duyệt)
                </label>
                <textarea
                  id="video-note"
                  rows={3}
                  value={currentNote}
                  onChange={(e) => onSaveVideoNote(activeVideo.id, e.target.value)}
                  placeholder="Ghi lại mốc phút quan trọng, cấu trúc câu hay hoặc từ mới nghe được trong video..."
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-[#0F1E36] outline-none focus:border-[#2563EB] dark:border-sky-300/20 dark:bg-sky-950/40 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Add Custom YouTube or Local Video File */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form
              onSubmit={handleAddYouTube}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-300/20 dark:bg-[#101C2E]"
            >
              <p className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                Thêm link video YouTube của bạn
              </p>
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#2563EB] dark:border-sky-300/20 dark:bg-sky-950/40 dark:text-white"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tiêu đề ngắn..."
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#2563EB] dark:border-sky-300/20 dark:bg-sky-950/40 dark:text-white"
                />
                <select
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value as 'english' | 'chinese' | 'toeic')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-[#0F1E36] dark:border-sky-300/20 dark:bg-sky-950/60 dark:text-white"
                >
                  <option value="english">EN</option>
                  <option value="chinese">中文</option>
                  <option value="toeic">TOEIC</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-medium text-white dark:bg-sky-500 dark:text-[#020B18]"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm vào danh sách xem
              </button>
            </form>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-300/20 dark:bg-[#101C2E]">
              <div>
                <p className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
                  Mở video offline từ máy tính / điện thoại
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-sky-100/75">
                  Hỗ trợ các file bài giảng MP4, WebM, MOV có sẵn trong thiết bị của bạn — phát trực tiếp ngay trong trình duyệt, không cần tải lên mạng.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleLocalFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-[#0F1E36] hover:bg-slate-100 dark:border-sky-300/25 dark:bg-sky-950/50 dark:text-sky-100 dark:hover:bg-sky-900/50"
              >
                <FolderOpen className="h-4 w-4" />
                Chọn file video để xem
              </button>
            </div>
          </div>
        </div>

        {/* Playlist sidebar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-sky-300/20 dark:bg-[#101C2E]">
          <div className="mb-3 flex items-center justify-between px-1">
            <h3 className="font-display text-sm font-semibold text-[#0F1E36] dark:text-white">
              Danh sách bài giảng
            </h3>
            <span className="text-xs text-slate-500 dark:text-sky-200/70 tabular-nums">
              Đã xem {watchedVideoIds.length}/{allVideos.length}
            </span>
          </div>
          <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
            {filteredVideos.map((v) => {
              const active = activeVideo.id === v.id && !localVideoUrl;
              const watched = watchedVideoIds.includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setLocalVideoUrl(null);
                    setSelectedId(v.id);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#2563EB] bg-blue-50 dark:border-sky-400/70 dark:bg-sky-500/20'
                      : 'border-slate-100 hover:bg-slate-50 dark:border-sky-300/10 dark:hover:bg-sky-900/30'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-sky-950/70 dark:text-sky-300">
                    {watched ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Video className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-500 dark:text-sky-300/80">
                      {v.levelTag} · {v.durationLabel}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-[#0F1E36] dark:text-white">
                      {v.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
